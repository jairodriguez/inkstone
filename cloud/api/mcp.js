// Inkstone MCP (streamable HTTP, stateless) on Vercel + Turso/libSQL.
// Pilot scope: memory_search, memory_exact, memory_write (review inbox),
// list_namespaces. Schema matches jairodriguez/inkstone src/db/schema.ts
// (chunks table); embeddings stay BLOB, semantic ranking is a later step.
//
// Env (Vercel, Sensitive, server-only):
//   TURSO_DATABASE_URL   libsql://<db>-<org>.turso.io
//   TURSO_AUTH_TOKEN     database token for that one business DB
//   INKSTONE_AGENT_TOKENS  JSON: {"<token>":{"agent":"muse",
//     "readPrefix":"/business/teyoapa","writePrefix":"/business/teyoapa"}}
import { createClient } from "@libsql/client";
import { randomUUID, createHash, timingSafeEqual } from "node:crypto";

const db = () => createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

function agentFor(req) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : "";
  if (!token) return null;
  let map = {};
  const raw = (process.env.INKSTONE_AGENT_TOKENS || "").trim();
  try { map = JSON.parse(raw || "{}"); } catch {
    // Plain-token fallback: whole env value is one agent token (muse, Teyoapa).
    map = { [raw]: { agent: "muse", readPrefix: "/business/teyoapa", writePrefix: "/business/teyoapa" } };
  }
  for (const [k, v] of Object.entries(map)) {
    const a = Buffer.from(k), b = Buffer.from(token);
    if (a.length === b.length && timingSafeEqual(a, b)) return v;
  }
  return null;
}
const under = (ns, prefix) => ns === prefix || ns.startsWith(prefix + "/");
const esc = (s) => s.replace(/[%_\\]/g, "\\$&");

const TOOLS = [
  { name: "memory_search", description: "Search Inkstone chunks by text within your read namespace.",
    inputSchema: { type: "object", properties: {
      query: { type: "string" }, namespace: { type: "string" },
      limit: { type: "integer", minimum: 1, maximum: 50 } }, required: ["query"] } },
  { name: "memory_exact", description: "Deterministic exact-name/substring lookup in your read namespace.",
    inputSchema: { type: "object", properties: {
      name: { type: "string" }, limit: { type: "integer", minimum: 1, maximum: 30 } },
      required: ["name"] } },
  { name: "memory_write", description: "Write one durable item to the review inbox under your write namespace.",
    inputSchema: { type: "object", properties: {
      text: { type: "string" }, namespace: { type: "string" },
      knowledge_type: { type: "string" } }, required: ["text"] } },
  { name: "list_namespaces", description: "Namespaces with chunk counts inside your read prefix.",
    inputSchema: { type: "object", properties: {} } },
];

async function callTool(agent, name, args = {}) {
  const client = db();
  const limit = Math.min(Math.max(args.limit || 10, 1), 50);
  if (name === "list_namespaces") {
    const r = await client.execute({
      sql: "SELECT namespace, COUNT(*) n FROM chunks WHERE namespace = ? OR namespace LIKE ? GROUP BY namespace ORDER BY n DESC",
      args: [agent.readPrefix, agent.readPrefix + "/%"] });
    return { readPrefix: agent.readPrefix, writePrefix: agent.writePrefix, namespaces: r.rows };
  }
  if (name === "memory_search" || name === "memory_exact") {
    const q = String(args.query || args.name || "").trim();
    if (q.length < 3) throw new Error("query/name needs at least 3 characters");
    const ns = args.namespace || agent.readPrefix;
    if (!under(ns, agent.readPrefix)) throw new Error("namespace outside read prefix");
    const terms = name === "memory_exact" ? [q] : q.split(/\s+/).filter((t) => t.length > 2);
    if (!terms.length) throw new Error("no searchable terms");
    const where = terms.map(() => "text LIKE ? ESCAPE '\\'").join(" AND ");
    const r = await client.execute({
      sql: `SELECT id, namespace, knowledge_type, lifecycle, text, created_at, updated_at
            FROM chunks WHERE (namespace = ? OR namespace LIKE ?)
            AND lifecycle != 'archived' AND valid_to IS NULL AND ${where}
            ORDER BY updated_at DESC LIMIT ?`,
      args: [ns, ns + "/%", ...terms.map((t) => "%" + esc(t) + "%"), limit] });
    return { count: r.rows.length, results: r.rows };
  }
  if (name === "memory_write") {
    const text = String(args.text || "").trim();
    if (!text) throw new Error("text is required");
    const ns = args.namespace || agent.writePrefix + "/phetch";
    if (!under(ns, agent.writePrefix)) throw new Error("namespace outside write prefix");
    const id = randomUUID();
    const hash = createHash("sha256").update(text).digest("hex");
    const dup = await client.execute({
      sql: "SELECT id FROM chunks WHERE hash = ? AND namespace = ? LIMIT 1", args: [hash, ns] });
    if (dup.rows.length) return { id: dup.rows[0].id, namespace: ns, duplicate: true };
    await client.execute({
      sql: `INSERT INTO chunks (id, path, source, namespace, knowledge_type, lifecycle, hash, text)
            VALUES (?, ?, ?, ?, ?, 'review', ?, ?)`,
      args: [id, `review/${agent.agent}/${id}`, `agent:${agent.agent}`, ns,
             args.knowledge_type || "fact", hash, text] });
    return { id, namespace: ns, lifecycle: "review", duplicate: false };
  }
  throw new Error("unknown tool: " + name);
}

export default async function handler(req, res) {
  if (req.method === "GET") return res.status(200).json({ ok: true, service: "inkstone-mcp" });
  if (req.method !== "POST") return res.status(405).json({ error: "method not allowed" });
  const agent = agentFor(req);
  if (!agent) return res.status(401).json({ error: "unauthorized" });
  const { id, method, params } = req.body || {};
  const reply = (result) => res.status(200).json({ jsonrpc: "2.0", id: id ?? null, result });
  try {
    if (method === "initialize") return reply({
      protocolVersion: params?.protocolVersion || "2025-03-26",
      capabilities: { tools: {} },
      serverInfo: { name: "inkstone-mcp", version: "0.1.0" } });
    if (method === "ping") return reply({});
    if (method === "notifications/initialized") return res.status(202).end();
    if (method === "tools/list") return reply({ tools: TOOLS });
    if (method === "tools/call") {
      const out = await callTool(agent, params.name, params.arguments);
      return reply({ content: [{ type: "text", text: JSON.stringify(out) }] });
    }
    return res.status(200).json({ jsonrpc: "2.0", id: id ?? null,
      error: { code: -32601, message: "method not found: " + method } });
  } catch (e) {
    return reply({ isError: true, content: [{ type: "text", text: String(e.message || e) }] });
  }
}
