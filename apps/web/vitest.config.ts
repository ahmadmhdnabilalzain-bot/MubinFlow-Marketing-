import { defineConfig } from "vitest/config";

// The browser tests each start the application from this folder, and
// Next allows one development server for a folder: files run in turn.
export default defineConfig({ test: { fileParallelism: false } });
