# Inkstone Cloud MCP

Stateless streamable-HTTP MCP server over Turso/libSQL, deployable on Vercel.
One database per business; per-agent bearer tokens carry read/write namespace
prefixes, so a token for one business cannot read or write another.

Tools: `memory_search`, `memory_exact`, `memory_write` (review inbox,
lifecycle `review`, dedupe by sha256 hash+namespace), `list_namespaces`.

## Deploy
1. Create a Turso database for the business.
2. Create a Vercel project from this `cloud/` folder.
3. Env vars (Sensitive, Production): `TURSO_DATABASE_URL`,
   `TURSO_AUTH_TOKEN`, `INKSTONE_AGENT_TOKENS` (JSON map, one token per agent:
   `{"<token>":{"agent":"<name>","readPrefix":"/business/<biz>","writePrefix":"/business/<biz>"}}`).
4. Deploy; verify `GET /mcp`, then tools/list and a test write/search.

Never commit tokens, database URLs with credentials, or business data.
Secrets live only in Vercel env vars. See `docs/AGENTS.md` for agent
installation and usage instructions, and `docs/PRD-inkstone-huckleberry.md`
for the system design.
