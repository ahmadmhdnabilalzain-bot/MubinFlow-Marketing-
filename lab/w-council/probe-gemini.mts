import { marketingGeminiCouncilMember } from "../../packages/media-gen/src/council-member";
import { fetchHttp } from "../../packages/media-gen/src/http";
const m = marketingGeminiCouncilMember({ id: "gemini", http: fetchHttp,
  relay: "https://mf-gemini-relay.mubinflow.workers.dev", job: "INT-council" });
const r = await m.ask({ phase: "brainstorm", system: "Answer in JSON.",
  prompt: 'Return {"ok": true} and nothing else.',
  signal: new AbortController().signal });
console.log(r);
