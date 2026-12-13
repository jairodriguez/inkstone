# Inkstone for Agents — Install & Use

Inkstone is shared business memory: how things are done here — errors,
corrections, decisions. Consult it before acting; write back what is durable.
Objective: generate intelligence that helps businesses succeed. Memory is the
base of that knowledge, not an archive for its own sake.

## Architecture
- One brain per business, many entry points. Businesses never mix:
  separate database, namespace prefix, and token per business.
- Raw sessions are archived in the owner's infrastructure and are the source
  for re-distillation. Harvest is live, never chat export.
- Nightly dreaming consolidates entries, detects contradictions, applies
  decay, and regenerates the wiki. The wiki is a cheap bootstrap for AIs,
  not human reading material.
- Deterministic layer (cron/webhooks/approval gates/sends) runs without an
  LLM. Roles (sales, quotes, logistics) are versioned SOPs in the business
  repo; any subscription worker executes them.

## Install (per business)
1. Create one Turso database per business.
2. Deploy `cloud/` to Vercel. Set Sensitive env vars: `TURSO_DATABASE_URL`,
   `TURSO_AUTH_TOKEN`, `INKSTONE_AGENT_TOKENS` (one token per agent/user,
   scoped to that business namespace prefix:
   `{"<token>":{"agent":"<name>","readPrefix":"/business/<biz>","writePrefix":"/business/<biz>"}}`).
3. Connect each entry point to `https://<project>/mcp` with its bearer token:
   Discord/Kimaki (mechanical gate via plugin), Codex/Claude Code (hooks),
   ChatGPT custom GPT, Muse, Slack (instructions + connector).
4. Verify: tools/list, list_namespaces, one test write + search, bad token 401.
5. Create the private business repo for wiki/SOPs/roles. No secrets in repos.

## Tools
- `memory_exact` — deterministic name lookup. Use for people, animals, clients.
- `memory_search` — topic search. Absence of hits is not proof of absence.
- `memory_write` — review inbox, dedupe by hash+namespace.
- `list_namespaces` — your read/write scope and entry counts.

## Rules for agents
- Search Inkstone before inventing anything. Name the business/namespace
  before searching or writing; never guess when ambiguous.
- Write back durable facts, decisions, preferences, corrections and verified
  outcomes, one entry at a time, dated and attributed, correct namespace.
- Harvest live in your own session; personal material stays out, doubt goes
  to the user's review. Nobody shares complete personal chats.
- No secrets, credentials, or private personal data in entries or public repos.
- Human approval for sends, prices, and commitments. Register results
  immediately and verify by read-back.
- If a write fails, report it. Never claim something was saved when it was not.
- Migration is never dual-master: shadow copy, delta by hash, short cutover
  window, old system becomes read-only backup.
