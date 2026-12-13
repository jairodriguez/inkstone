# Inkstone for Agents — Install & Use

Inkstone is shared business memory: how things are done here — errors,
corrections, decisions. Consult it before acting; write back what is durable.

## Install (per business)
1. Create one Turso database per business. Businesses never share a database.
2. Deploy `cloud/` to Vercel. Set Sensitive env vars: `TURSO_DATABASE_URL`,
   `TURSO_AUTH_TOKEN`, `INKSTONE_AGENT_TOKENS` (one token per agent/user,
   scoped to that business namespace prefix).
3. Connect your agent platform to the MCP endpoint `https://<project>/mcp`
   with its bearer token. Supported entry points: Discord/Kimaki, ChatGPT
   custom GPT, Muse, Slack, Codex, Claude Code, OpenCode.
4. Verify: tools/list, list_namespaces, one test write + search.

## Rules for agents
- Search Inkstone before inventing anything: `memory_exact` for names,
  `memory_search` for topics.
- Write back durable facts, decisions, preferences, corrections and verified
  outcomes, one entry at a time, dated and attributed, in the correct
  namespace. Never mix businesses.
- Harvest live: write distilled business entries from your own session.
  Personal material stays out; doubt goes to the user's review inbox.
  Nobody shares complete personal chats.
- No secrets, credentials, or private personal data in entries or repos.
- The nightly dreaming cycle consolidates entries, detects contradictions,
  and regenerates the wiki. The wiki is a cheap bootstrap for AIs, not
  human reading material.
- If a write fails, report it. Never claim something was saved when it was not.
