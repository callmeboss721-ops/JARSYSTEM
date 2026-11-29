# Release Checklist MCP App (Antigravity + Vercel)

An MCP App plugin built with [`@modelcontextprotocol/ext-apps`](https://www.npmjs.com/package/@modelcontextprotocol/ext-apps) and `@modelcontextprotocol/sdk` that tracks release checklist items:

- **Inline in chat** (`ui://release-checklist/inline.html`) — compact readiness card with progress bar, 1-click toggle, quick add, and "Open Side Panel Board".
- **Side panel board** (`ui://release-checklist/panel.html`) — 4-column Kanban board (`To Do`, `In Progress`, `Blocked`, `Done`) with category filters (`Security`, `QA`, `Infra`, `Comms`), owner/notes, status transitions, and "Share Readiness in Chat".

## Deploy on Vercel

1. Set the Vercel project **Root Directory** to `artifacts/release-checklist-mcp-app`.
2. Vercel reads `vercel.json` (`pnpm run build`), compiles the single-file MCP App HTML views into `dist/ui/`, and exposes Streamable HTTP MCP at:
   - `https://release-checklist-mcp-app.vercel.app/mcp` (rewritten to `/api/mcp`)
3. *(Note on persistence)*: Serverless instances use in-memory state per warm instance unless backed by an external store or `CHECKLIST_STORE_PATH` on a persistent server.

## Local Development

```bash
# Build single-file UI bundles + TypeScript server
pnpm --filter @workspace/release-checklist-mcp-app run build

# Run tests
pnpm --filter @workspace/release-checklist-mcp-app run test

# Start local Streamable HTTP MCP server (http://localhost:3005/mcp)
pnpm --filter @workspace/release-checklist-mcp-app run dev

# Or run over stdio
pnpm --filter @workspace/release-checklist-mcp-app run start:stdio
```

## Connect to Antigravity / MCP Clients

**Remote (Vercel Streamable HTTP):**

```json
{
  "mcpServers": {
    "release-checklist": {
      "url": "https://release-checklist-mcp-app.vercel.app/mcp"
    }
  }
}
```

**Local (stdio):**

```json
{
  "mcpServers": {
    "release-checklist": {
      "command": "node",
      "args": ["artifacts/release-checklist-mcp-app/dist/server-stdio.js"]
    }
  }
}
```
