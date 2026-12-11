// Browser entry for the scroll-timeline test page.
import { mountScrub, mountStory } from "../src/scroll-timeline";
import { detectEnv } from "../src/capabilities";

const q = new URLSearchParams(location.search);
const force = q.get("force") as "native" | "motion" | null;
const env = detectEnv();
const f = force ? { force } : {};
const $ = (id: string) => document.getElementById(id)!;
const scrub = mountScrub($("card"), env, {
  from: { opacity: 0 }, to: { opacity: 1 }, span: [0, 0.4], ...f });
const story = mountStory($("sec"), $("inner"), env, {
  length: 4, ...f,
  beats: [{ el: $("b1"), from: { opacity: 0 }, to: { opacity: 1 },
    at: [0.1, 0.4] }] });
(window as never as { __tl: object }).__tl = { scrub, story };
