// The documents, steps and history of the demo clients: what each
// client's page shows. Fictional, like everything in the demo store.
import type { ClientRow, ClientView, DocRow, TaskRow }
  from "../src/server/data/types";

const doc = (artifact: string, name: string, version: number,
  status: string, stage: string, author: string, date: string,
  released: boolean, reviews: DocRow["reviews"] = []): DocRow =>
  ({ artifact, name, version, status, stage, author, date, released,
    reviews });

const task = (id: string, agent: string, artifact: string, step: string,
  state: string, day: string, micros: number, extra: Partial<TaskRow> = {}):
  TaskRow => ({ id, agent, artifact, step, version: 1, state, todo: "",
  createdAt: `${day}T09:00:00.000Z`, costMicros: micros, notes: [],
  refused: 0, calls: 4, beside: [], ...extra });

const done = (day: string): Partial<TaskRow> =>
  ({ startedAt: `${day}T09:02:00.000Z`, endedAt: `${day}T09:31:00.000Z` });

export const DEMO_CLIENTS: ClientRow[] = [
  { client: "harbour-loaf", nameEn: "Harbour Loaf Bakery",
    nameAr: "مخبز رغيف الميناء", sector: "Food", stage: "production",
    documents: 3, waiting: [], waitingFor: { client: 1, operator: 0 },
    lastAct: { at: "2026-12-19T10:00:00.000Z", kind: "document",
      who: "copywriter" } },
  { client: "meridian-smile", nameEn: "Meridian Smile Clinic",
    nameAr: "عيادة ميريديان للأسنان", sector: "Health",
    stage: "strategy", documents: 2, waiting: [],
    waitingFor: { client: 0, operator: 1 },
    lastAct: { at: "2026-12-18T14:20:00.000Z", kind: "document",
      who: "marketing-strategist" } },
  { client: "dune-atelier", nameEn: "Dune Atelier",
    nameAr: "دون أتيليه", sector: "Fashion", stage: "onboarding",
    documents: 1, waiting: [], waitingFor: { client: 1, operator: 0 },
    lastAct: { at: "2026-12-20T07:10:00.000Z", kind: "document",
      who: "client-onboarding" } },
];

const audit = (c: ClientRow) => c.lastAct ? [c.lastAct] : [];
const view = (c: ClientRow, documents: DocRow[], tasks: TaskRow[]):
  ClientView => ({ client: c.client, nameEn: c.nameEn, nameAr: c.nameAr,
  sector: c.sector, documents, waiting: [], tasks, looks: [],
  cost: { runsMicros: 0, entriesAed: 0, entries: 0, byAgent: [] },
  audit: audit(c) });

export function demoViews(): Record<string, ClientView> {
  const [a, b, c] = DEMO_CLIENTS as [ClientRow, ClientRow, ClientRow];
  const ok = [{ by: "quality-reviewer", verdict: "pass" }];
  return {
    [a.client]: view(a, [
      doc("client-brief", "Structured client brief", 1, "approved",
        "onboarding", "client-onboarding", "2026-12-01", true, ok),
      doc("content-plan", "Content plan", 2, "draft", "planning",
        "copywriter", "2026-12-10", false, [{ by: "quality-reviewer",
          verdict: "hold", note: "The freshness claim has no proof." }]),
      doc("post", "Opening-week posts", 1, "draft", "production",
        "graphic-designer", "2026-12-17", false)], [
      task("a1", "copywriter", "content-plan", "draft", "done",
        "2026-12-10", 420000, done("2026-12-10")),
      task("a2", "graphic-designer", "post", "make", "done",
        "2026-12-17", 610000, done("2026-12-17")),
      task("a3", "graphic-designer", "post", "variants", "blocked",
        "2026-12-18", 0, { blockedReason: "No brand colours on file" })]),
    [b.client]: view(b, [
      doc("client-brief", "Structured client brief", 1, "approved",
        "onboarding", "client-onboarding", "2026-12-05", true, ok),
      doc("market-study", "Market study", 1, "draft", "strategy",
        "marketing-strategist", "2026-12-18", false)], [
      task("b1", "marketing-strategist", "market-study", "draft", "done",
        "2026-12-18", 530000, done("2026-12-18"))]),
    [c.client]: view(c, [
      doc("client-brief", "Structured client brief", 1, "draft",
        "onboarding", "client-onboarding", "2026-12-20", false)], [
      task("c1", "client-onboarding", "client-brief", "interview",
        "running", "2026-12-20", 90000,
        { startedAt: "2026-12-20T07:00:00.000Z" })]),
  };
}
