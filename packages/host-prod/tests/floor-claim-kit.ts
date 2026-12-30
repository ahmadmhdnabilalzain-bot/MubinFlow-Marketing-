// A store on one file, so two real processes share a row: what the claim
// of a floor go-on needs of the host, and no more. Run by itself it is the
// process that starts the run and never ends it.
import fs from "node:fs";
import { floorAnswered, type FloorRow } from "../src/floor-go-on";

export const ROW = (dir: string): FloorRow => ({ client: "us",
  subject: "s", dir, job: "INT-claim", matter: "floor-guide/x" });

export function fileHost(file: string) {
  const read = () => JSON.parse(fs.readFileSync(file, "utf8"));
  return { time: { iso: () => "2026-12-07T09:00:00.000Z" }, ports: { store: {
    get: async () => ({ ok: true, ...read() }),
    replace: async (_c: string, _k: string, record: unknown) => {
      fs.writeFileSync(file, JSON.stringify({ record,
        version: read().version + 1 }));
      return { ok: true };
    } } } } as never;
}

const [, self, file, dir, began] = process.argv;
if (self?.endsWith("floor-claim-kit.ts")) {
  // a run longer than any tick: it says it began, and stays
  await floorAnswered(fileHost(file!), ROW(dir!), () => {
    fs.writeFileSync(began!, "1");
    return new Promise(() => { setInterval(() => {}, 1000); });
  });
}
