// The real chat over an honest reader, for the tests of the one gate.
import { marketingChatKey } from "@payroll/contract";
import { marketingAskAnswer, marketingAsks, marketingListMissing }
  from "../../../src/marketing";
import { BRAND_NONE, BRIEF, chatRig, CLIENT, GUARD, NEW_FLOOR, READBACK,
} from "./intake-chat-kit";
import { honest } from "./honest-reader";

export const base = { say: `Noted. ${READBACK}`, brief: BRIEF,
  brandSource: BRAND_NONE, ...GUARD };
export const floorOf = (over: Record<string, string>) => NEW_FLOOR.map((f) =>
  f.field in over ? { field: f.field, value: over[f.field]! } : f);
export const ready = (over: Record<string, string> = {}) =>
  ({ ...base, floor: floorOf(over), ready: true });
/** Every answer but the licence. */
export const rest = { ...ready(), floor: floorOf({})
  .filter((f) => f.field !== "licence") };
export const licence = (value: string) => ({ ...base,
  floor: [{ field: "licence", value }] });
export const talk = (say: string) => ({ say });
/** The seat asks for the verdict on what is already recorded. */
export const again = { ...base, floor: [], ready: true };

/** The seat answers each message with the turn the test names for it, and
 * with plain talk once that is sent back. */
export async function gateChat(
  o: Parameters<typeof chatRig>[2] = {}) {
  let next: any = talk("Tell me.");
  let retry: any = talk("Noted.");
  // each reply in its own words, as a seat's are
  let n = 0;
  const seat = (i: any) => {
    const turn = i.notice ? retry : next;
    n += 1;
    return { ...turn, say: `${turn.say} (${"again, ".repeat(n)}${n})` };
  };
  const h = await chatRig([seat as never], [], { honest, ...o });
  const start = async (order = "o-1") => {
    const r = await h.chat.start({ client: CLIENT, order,
      service: "website" });
    if (!r.ok) throw new Error(r.message);
  };
  await start();
  const store = h.r.ports.store;
  const record = async () => {
    const r = await store.get(CLIENT, "intake-chat",
      marketingChatKey(CLIENT, "website"));
    if (!r.ok) throw new Error(r.message);
    return r.record;
  };
  /** `bare`: only what is typed, as an answer to a question. */
  const say = (words: string, turn: object = talk("Noted."),
    bare = false, sentBack: object = talk("Noted.")) => {
    next = turn;
    retry = sentBack;
    return h.chat[bare ? "plain" : "reply"](CLIENT, words);
  };
  const rows = async () => (await marketingAsks(store, CLIENT))
    .filter((a) => a.words.includes("licence is not in hand"));
  const rule = async (answer: string) => {
    for (const row of await rows()) {
      await marketingAskAnswer(store, CLIENT, row.id, answer);
    }
  };
  const door = (order = "o-1") =>
    marketingListMissing(store, CLIENT, "website", order);
  const opens = async () => {
    const y = await h.chat.approve(CLIENT);
    if (process.env["SHOW"]) console.log(y.ok ? "yes" : y.message,
      await door(), (await record()).floor["licence"]);
    return (await door()).length === 0;
  };
  return { h, start, say, rows, rule, door, opens, record, store };
}

