import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createReleaseChecklistServer } from "./mcp-server.js";

async function main() {
  const server = createReleaseChecklistServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Failed to start Release Checklist MCP App (stdio):", error);
  process.exit(1);
});
