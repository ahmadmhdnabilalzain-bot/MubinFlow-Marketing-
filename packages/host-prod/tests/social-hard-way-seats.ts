// The seats of the social order gone the hard way: every talk is answered
// through the real points door. The reader is silent once in each talk and
// says no while faults are listed, and each ruling is refused once.
import path from "node:path";

const tool = (name: string) => import(path.resolve(__dirname,
  "..", "..", "..", "tools", "lib", name));
const HELD = "Warmer.";
export const MENDS = 3;
export const mended = (caption: string) => caption.split(HELD).length - 1;

export type Call = { at: string; what: string };

export async function talkSeats(now: () => string) {
  const { pointed } = await tool("talk-door.mjs");
  const { pointedReply } = await tool("points-testkit.mjs");
  const { HAVE_ASK } = await tool("talks.mjs");
  const { channelSeat } = await tool("talk-seat.mjs");
  const calls: Call[] = [];
  const once = new Set<string>();
  const first = (key: string) => !once.has(key) && Boolean(once.add(key));
  const note = (what: string) => calls.push({ at: now(), what });
  const say = (v: object) => JSON.stringify(v);

  // the reader: a yes only when no fault is listed
  const read = (task: string) => {
    const piece = /Fresh (\w+)/.exec(task)?.[1];
    if (first(`silent/${piece}`)) {
      note(`reader silent ${piece}`);
      throw new Error("the creative-director gave no answer");
    }
    const yes = task.includes('"faults":[]');
    note(`reader ${yes ? "yes" : "no"} ${piece}`);
    return say({ confirmed: yes,
      words: yes ? "It is warm now." : "The light is cold: warm it." });
  };
  // the first side shown a ruling says no, the next ones yes
  let newRuling = false;
  const receipt = () => {
    const yes = !newRuling;
    newRuling = false;
    note(yes ? "receipt yes" : "receipt no");
    return say({ confirmed: yes,
      words: yes ? "I have it." : "I cannot see how to do it." });
  };
  const answer = (task: string) => {
    if (task.includes('"faults":[')) return read(task);
    if (task.includes(HAVE_ASK)) return receipt();
    if (/"stands": true or /.test(task)) {
      note("ruling: change it");
      newRuling = true;
      return say({ stands: false, words: "Warm the light once more." });
    }
    note("asker checks the work");
    return say({ settled: true, words: "I accept it." });
  };
  const ask = pointed(async (o: { task: string }) =>
    ({ text: pointedReply(o.task, answer(o.task)) }));
  return { talkSeat: channelSeat(ask, "stand-in"), calls };
}
