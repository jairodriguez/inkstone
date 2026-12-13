# inkstone-mcp — pilot (Teyoapa)

Stateless streamable-HTTP MCP over Turso/libSQL, deployable on Vercel.
Prepared 2026-12-11 while waiting on Jairo's Vercel token; tested locally
against a file DB (write → duplicate guard → search → namespace rejection →
list_namespaces → bad-token 401 all pass).

Tools: `memory_search`, `memory_exact`, `memory_write` (review inbox,
lifecycle `review`, dedupe by sha256 hash+namespace), `list_namespaces`.
Per-agent bearer tokens carry read/write namespace prefixes; a token for
Teyoapa cannot read or write another business. One Turso DB per business.

## Deploy (once Vercel token arrives via secure flow)
1. Create Vercel project `inkstone-mcp` from this folder.
2. Env vars (Sensitive, Production): `TURSO_DATABASE_URL`
   (libsql://<db>-<org>.turso.io),
   `TURSO_AUTH_TOKEN` (mint via Turso platform API, straight into Vercel),
   `INKSTONE_AGENT_TOKENS` (JSON map, one token per agent).
3. Deploy; verify `GET /mcp` → ok, then tools/list + a test write/search
   with Muse's token before connecting any other agent.

## Still pending
- Mac audit/export of the 3.2 GB Inkstone DB, then import into
  `<db>` (schema from jairodriguez/inkstone may lag the Mac).
- Semantic search: embeddings are BLOBs in `chunks`; pilot search is
  term/LIKE. Convert to libSQL native vector + index after import,
  no re-embedding needed.
- Audit log table (who/namespace/when) before Kestrel/other agents connect.

## Deployed 2026-12-11
- Vercel project `inkstone-mcp` (<prj-id>), team
  <vercel-team>, production https://<app>.vercel.app/mcp
- Env (Sensitive, Production): TURSO_DATABASE_URL, TURSO_AUTH_TOKEN,
  INKSTONE_AGENT_TOKENS. `chunks` table + namespace/hash indexes created in
  Turso DB <db> (empty; Mac import still pending).
- Verified live: GET /mcp ok, tools/list (4 tools), list_namespaces empty,
  no-auth 401. Agent token in env is a temporary verification token, value
  discarded — rotate before real use: Jairo generates a token, sets
  INKSTONE_AGENT_TOKENS in Vercel (JSON map per api/mcp.js header) and enters
  the same token via Muse secure connector flow for <app>.vercel.app,
  then redeploy.
- 2026-12-11 redeploy <dpl-id> READY after Jairo
  updated INKSTONE_AGENT_TOKENS (env updatedAt after prior deployment).
  GET /mcp 200, but tools/list with Muse's secure-flow token still 401:
  token mismatch or env value not the JSON map. Fix: set env to exactly
  {"<token>":{"agent":"muse","readPrefix":"/business/teyoapa",
  "writePrefix":"/business/teyoapa"}} with the same token entered in the
  secure flow, redeploy, retest. No write/search round-trip done yet.
- 2026-12-11 redeploy <dpl-id> READY with plain-token
  fallback in agentFor (env may be raw token, not only JSON map).
  GET /mcp 200, tools/list with Muse secure-flow token still 401.
  Token values differ between Vercel env and secure flow; Jairo must set
  the exact same plain value both places (no JSON needed now), redeploy.
- 2026-12-11 redeploy <dpl-id> READY after Jairo set
  plain token both places. VERIFIED LIVE: GET /mcp 200, tools/list 200,
  list_namespaces 200 (empty), memory_write 200 id
  a010b3ff-fcb6-469d-9b6e-596cc901afed in /business/teyoapa/phetch (review),
  memory_search 200 found it. Muse token works.
