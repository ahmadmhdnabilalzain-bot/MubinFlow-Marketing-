// A post sent back goes to the makers of its design and of its copy, each
// with the client's words whole; code never picks one by the words. The
// post is made again only from the new version's own files.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  marketingPeriodAt, marketingRequestRevision,
} from "@payroll/marketing/marketing";
import { CLIENT, month, reached } from "./sent-back-rig";

describe("a post with documents behind it", () => {
  it.each(["fix the spelling in the caption text",
    "صلحوا الإملاء بنص المنشور"])("goes to both makers: %s",
    async (words) => {
      const m = await month();
      const own = await m.ownPost();
      const first = (await own.asked())!;
      const period = (await marketingPeriodAt(m.store, CLIENT,
        "2026-12-07"))!;
      const ask = (at: { post: string; action: string }) =>
        marketingRequestRevision({ store: m.store, changes: m.changes },
          { client: CLIENT, period, piece: at.post, action: at.action,
            id: randomUUID(), session: m.session, words,
            chosen: "minor" });
      const from = m.prompts.length;
      expect(await ask(first)).toMatchObject({ ok: true });
      await m.ticks();
      const at = await reached(m, words, from);
      expect(at.makers).toBeGreaterThanOrEqual(2);
      const posts = async () => {
        const l = await m.store.list(CLIENT, "post",
          (p) => p.id === first.post);
        return l.ok ? l.records[0]!.record : undefined;
      };
      const versions = await m.store.list(CLIENT, "document",
        (d) => /^(design|copy)-deliverable$/.test(d.envelope.artifact)
          && d.key === own.key);
      expect(versions.ok && versions.records.map((r) =>
        `${r.record.envelope.artifact} ${r.record.envelope.version}`))
        .toEqual(expect.arrayContaining(["design-deliverable 2",
          "copy-deliverable 2"]));
      // the new design has no files yet: the post waits, with a row
      expect((await posts())!.state).toBe("changes-requested");
      const rows = await m.store.list(CLIENT, "alarm",
        (a) => a.subject.startsWith("export "));
      expect(rows.ok && rows.records).toHaveLength(1);
      await m.files(own.key, 2);
      await m.ticks();
      const made = (await posts())!;
      expect(made.state).toBe("ready");
      expect(made.media.join()).toContain("-2.jpg");
      expect(made.media.join()).not.toContain("-1.jpg");
      expect((await own.asked())!.action).not.toBe(first.action);
      // past the allowance now: the same words are a new request
      const before = m.prompts.length;
      expect(await ask((await own.asked())!))
        .toMatchObject({ code: "request-routing" });
      expect(await reached(m, words, before)).toMatchObject({ rows: 1 });
    }, 300_000);
});
