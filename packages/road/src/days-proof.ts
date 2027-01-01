// What the thirty days must prove beyond their counts: which days were
// lost and who was told, and which posts wait for a file.
import { expect } from "vitest";
import { TEAM_QUEUE } from "@payroll/contract";
import {
  marketingPieceIdOf, marketingPostIdFor, marketingSlotKey,
} from "@payroll/marketing/marketing";
import { pgRecords } from "../../host-prod/src/kv";
import type { Road } from "./road";

/** No day is missing but 12-09 of the platforms that give only today's
 * totals, and each such day is told on the platform's own row. Instagram
 * gives a day gone by, so it is caught up. */
export async function onlyLostDays(r: Road, readings: any[]) {
  const rows = await pgRecords(r.w.h.db, r.w.h.time.iso)
    .list<{ reasons: string[] }>(TEAM_QUEUE, r.client);
  for (const p of ["instagram", "tiktok", "x"]) {
    const read = readings.filter((x: any) => x.record.platform === p)
      .map((x: any) => x.record.day as string).sort();
    const lost = p === "instagram" ? [] : ["2026-12-09"];
    const all: string[] = [];
    for (let t = Date.parse(read[0]!); t <= Date.parse(read.at(-1)!);
      t += 86_400_000) all.push(new Date(t).toISOString().slice(0, 10));
    expect(all.filter((d) => !read.includes(d))).toEqual(lost);
    const told = (rows.find((x) => x.key
      === `${r.client}/stopped/daily-read-${p}`)?.value.reasons ?? [])
      .filter((x) => x.includes("cannot give"));
    expect(told).toHaveLength(lost.length);
    for (const [i, d] of lost.entries()) {
      expect(told[i]).toContain(`${p} cannot give ${d} (`);
    }
  }
}

/** The row of every slot's post that waits for a file never exported,
 * by slot: the road's own stand-ins export none of a calendar slot. */
export async function waitingSlots(r: Road) {
  const { store } = r.w.ports;
  const cals: any = await store.list(r.client, "document", (d: any) =>
    d.envelope.artifact === "content-calendar"
    && d.envelope.status === "released");
  const out: { slot: string; subject: string }[] = [];
  for (const { record: cal } of cals.records) {
    for (const slot of cal.body.postSlots) {
      const id = await marketingPostIdFor(store, r.client, cal, slot);
      const piece = marketingPieceIdOf(r.client,
        marketingSlotKey(slot.id), "slot");
      const files: any = await store.list(r.client, "finishing-act",
        (a: any) => a.piece === piece && a.outcome === "done" && !!a.file);
      expect(files.records, slot.id).toEqual([]);
      expect((await store.get(r.client, "post", id)).ok, slot.id)
        .toBe(false);
      out.push({ slot: slot.id, subject: `talk-held/export ${id}` });
    }
  }
  return out;
}
