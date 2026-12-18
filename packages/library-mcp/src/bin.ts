#!/usr/bin/env tsx
// Starts the library server on stdio: `pnpm --filter
// @payroll/marketing-library-mcp serve`.
import { StdioServerTransport }
  from "@modelcontextprotocol/sdk/server/stdio.js";
import { marketingCreateServer } from "./server";

await marketingCreateServer().connect(new StdioServerTransport());
