import { defineConfig } from "vitest/config";

// The service tests drive a whole pilot on real timers and leases:
// run in parallel with each other they starve one another of CPU and
// a lease or a limit runs out between two ticks (the cause of "two
// services", "4ft" and "never for the recommendation" failing in the
// full run and passing alone). One file at a time is the cause fixed.
export default defineConfig({
  test: { fileParallelism: false },
});
