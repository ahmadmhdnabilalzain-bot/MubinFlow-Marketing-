// The sign-in stub and the scripted model, in the run's own process.
import http from "node:http";

/** `hold`: the model keeps a PROOF-HOLD turn open; `held` counts them. */
export const stall = { hold: false, held: 0 };
let n = 0;

const body = (q_, f) => { let b = ""; q_.on("data", (d) => { b += d; });
  q_.on("end", () => f(b)); };
const json = (s, v, code = 200) => { s.writeHead(code,
  { "content-type": "application/json" }); s.end(JSON.stringify(v)); };
export const stub = http.createServer((r, s) => body(r, (b) => {
  const j = b ? JSON.parse(b) : {};
  if (r.url.endsWith("/otp")) return json(s, {});
  if (r.url.endsWith("/verify")) return json(s, { user: { id: `u-${j.email}`,
    email: j.email, email_confirmed_at: "2026-12-01T00:00:00Z" } });
  return json(s, {}, 404);
}));
function seat(j) {
  const names = (j.tools ?? []).map((t) => t.name);
  const read = names.find((t) => t.endsWith("__reading"));
  const last = JSON.stringify(j.messages.at(-1));
  const done = [{ type: "text", text: "done" }];
  if (read) {
    return last.includes("tool_result") ? done : [{ type: "tool_use",
      id: `toolu_r${n}`, name: read, input: { ok: true, lost: false,
        reason: "", words: "Nothing wrong." } }];
  }
  const reply = names.find((t) => t.endsWith("__reply"));
  if (!reply) return [{ type: "text", text: "scripted" }];
  const tag = [...JSON.stringify(j.messages)
    .matchAll(/PROOF-[A-Z0-9]+/g)].at(-1)?.[0] ?? "none";
  if (stall.hold && tag.startsWith("PROOF-HOLD")) {
    stall.held += 1;
    return null;
  }
  return last.includes("tool_result") ? done : [{ type: "tool_use",
    id: `toolu_s${Date.now()}${n}`, name: reply,
    input: { say: `Scripted seat answer to ${tag}.` } }];
}
export const model = http.createServer((r, s) => body(r, (b) => {
  if (!r.url.startsWith("/v1/messages") || r.url.includes("count_tokens")) {
    return json(s, { input_tokens: 10 });
  }
  const j = JSON.parse(b); n += 1;
  const blocks = seat(j);
  if (blocks === null) return;
  const stop = blocks.some((x) => x.type === "tool_use") ? "tool_use"
    : "end_turn";
  const usage = { input_tokens: 10, output_tokens: 5 };
  const msg = { id: `msg_${n}`, type: "message", role: "assistant",
    model: j.model, stop_sequence: null, usage };
  if (!j.stream) return json(s, { ...msg, content: blocks,
    stop_reason: stop });
  s.writeHead(200, { "content-type": "text/event-stream" });
  const ev = (type, d) => s.write(`event: ${type}\ndata: ${
    JSON.stringify({ type, ...d })}\n\n`);
  ev("message_start", { message: { ...msg, content: [],
    stop_reason: null } });
  blocks.forEach((c, i) => {
    ev("content_block_start", { index: i, content_block: c.type === "text"
      ? { type: "text", text: "" } : { ...c, input: {} } });
    ev("content_block_delta", { index: i, delta: c.type === "text"
      ? { type: "text_delta", text: c.text } : { type: "input_json_delta",
        partial_json: JSON.stringify(c.input) } });
    ev("content_block_stop", { index: i });
  });
  ev("message_delta", { delta: { stop_reason: stop, stop_sequence: null },
    usage });
  ev("message_stop", {});
  return s.end();
}));
