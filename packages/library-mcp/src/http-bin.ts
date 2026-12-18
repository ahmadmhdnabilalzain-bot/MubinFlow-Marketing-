#!/usr/bin/env tsx
// Starts the HTTP face: `pnpm --filter @payroll/marketing-library-mcp
// serve:http`. MARKETING_MCP_PORT (3917), MARKETING_MCP_HOST
// (127.0.0.1), MARKETING_MCP_BASE_URL (the address agents are given)
// and MARKETING_MCP_TOKEN (a bearer token; none means open).
import type { AddressInfo } from "node:net";
import { marketingListen } from "./http";

const port = Number(process.env.MARKETING_MCP_PORT ?? 3917);
const host = process.env.MARKETING_MCP_HOST ?? "127.0.0.1";
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error(`MARKETING_MCP_PORT is not a port: ${
    process.env.MARKETING_MCP_PORT}`);
}
const token = process.env.MARKETING_MCP_TOKEN;
if (token !== undefined && token.length < 16) {
  throw new Error("MARKETING_MCP_TOKEN must be at least 16 characters");
}
const baseUrl = process.env.MARKETING_MCP_BASE_URL
  ?? `http://${host}:${port}`;
const s = await marketingListen({ baseUrl, ...(token ? { token } : {}) },
  port, host);
console.error(`marketing-library http on ${host}:${
  (s.address() as AddressInfo).port}, ${token ? "bearer token" : "open"}`
  + `, agents are given ${baseUrl}/mcp`);
