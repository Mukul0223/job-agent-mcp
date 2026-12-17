# Job Tracker Agent (MCP + Claude)

A Model Context Protocol server that exposes a PostgreSQL job-application
database as tools, plus a Claude-powered agent that answers questions using them.

## Architecture
agent.ts (Claude tool-calling loop) --stdio--> server.ts (MCP server) --> PostgreSQL

## Setup
1. `npm install`
2. `createdb jobtracker && psql jobtracker -f schema.sql`
3. `cp .env.example .env` and fill in your values
4. `npm run agent -- "Which applications are stuck?"`

## Inspect the server on its own
`npx @modelcontextprotocol/inspector npx tsx src/server.ts`

## Roadmap
- [ ] Structured JSON outputs
- [ ] Conversation memory
- [ ] Automated evals (src/evals.ts)
- [ ] Write tools (add application, update status)
