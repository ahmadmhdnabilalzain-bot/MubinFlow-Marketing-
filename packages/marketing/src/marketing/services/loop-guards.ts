// The ceilings on a task's tool calls that count good calls too
// (LEDGER 4za): no real job meets them, so they only end an endless
// loop. The contract's smaller figures no longer stop work. Guards on
// failed calls, and the owner's own numbers (4k two attempts a step,
// 4bl 120 looks), stay where they are.
export const MARKETING_LOOP_GUARD = {
  checks: 200,
  films: 400,
  renders: { stills: 200, draft: 100, final: 100, model: 100, frames: 100 },
  pieceRenders: { stills: 800, draft: 400, final: 400, model: 400,
    frames: 400 },
  rivalLooks: 300,
} as const;
