// The social walks' stand-ins for every model of the month: a writer that
// makes each piece in the form its slot asks for, and the designer,
// motion studio and film door that make it (all files, no model: 4sm).
import { recordSocialAct } from "../../packages/worker-service/src";

type Piece = Record<string, unknown>;
type Write = (brief: unknown, days: string[], platform: unknown,
  catalogue: unknown, notes: unknown, forms?: string[]) =>
  Promise<Piece[]>;
/** "posts" plants a writer that hands in posts whatever it is asked. */
export type Asked = "slots" | "posts";

export async function socialStandIns(asked: Asked = "slots") {
  const { dryAgents } = await import(
    "../../tools/lib/social-calendar-dry-agents.mjs") as { dryAgents:
    () => { agents: { write: Write } } };
  const { standIns } = await import(
    "../../tools/lib/social-rehearsal-standins.mjs") as { standIns:
    () => { designer: unknown; motion: unknown; film: unknown;
      describe: unknown } };
  const { write } = dryAgents().agents;
  const fakes = standIns();
  const agents = {
    write: (async (b, days, p, c, n, forms) => (await write(b, days, p, c,
      n, asked === "slots" ? forms : [])).map((x) => ({ ...x,
      // the client's own accounts; the writer is told to add hashtags
      platform: "instagram", hashtags: ["#UAE", "#Dubai"] }))) as Write,
<<<<<<< HEAD
    // a real reviewer says why, on an approve too
    seat: async () => ({ ok: true, reasons: ["The words match the brief "
      + "and the platform, and both languages say the same thing."] }),
||||||| merged common ancestors
    seat: async () => ({ ok: true }),
=======
    // an approval holds only with the seat's own words
    seat: async () => ({ ok: true, reasons: ["read on its picture: it "
      + "holds what the brief asks"] }),
>>>>>>> origin/claude/w-fourth-join
    repair: async (_b: unknown, p: object) => p,
    revise: async (_b: unknown, p: { caption: { en: string; ar: string } },
      req: string) => ({ ...p, caption: {
      en: `${p.caption.en} (${req})`, ar: p.caption.ar } }) };
  return { agents, designer: fakes.designer, motion: fakes.motion,
    genPorts: async () => fakes.film, describe: fakes.describe };
}

/** The client approves every video script that waits (4xa); `run` is
 * one pass of the client's jobs. Returns how many it approved. */
export async function approveScripts(rec: { get<T>(kind: string,
  key: string): Promise<T | null | undefined> }, client: string,
order: string, at: string, run: () => Promise<unknown>) {
  const o = await rec.get<{ pieces: { id: string; check: string }[] }>(
    "social-order", `${client}/${order}`);
  const waiting = o!.pieces.filter((x) => x.check === "script");
  for (const p of waiting) {
    await recordSocialAct(rec as never, client, order,
      { piece: p.id, kind: "script-approve" }, at);
  }
  // the videos are made, then the month is shown
  await run();
  await run();
  return waiting.length;
}
