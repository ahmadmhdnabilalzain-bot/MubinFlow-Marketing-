import { describe, expect, it } from "vitest";
import {
  approve, editPost, isApproved, markPublished, requestChanges,
  showToClient,
} from "../src";
import { AR, approved, draft, EN, NOW, SITE } from "./kit";

const shown = (id = "p1") => {
  const s = showToClient(SITE, draft(EN, id));
  if (!s.ok) throw new Error(s.message);
  return s;
};

describe("draft, show, approve", () => {
  it("shows the client the page itself, not indexable", () => {
    const s = shown();
    expect(s.post.status).toBe("shown");
    expect(s.view.html).toContain("<h1>Ramadan opening hours</h1>");
    expect(s.view.html).toContain('content="noindex, nofollow"');
    expect(s.view.html).not.toContain('rel="canonical"');
  });
  it("the client owner approves the hash they were shown", () => {
    const s = shown();
    const a = approve(s.post, { by: "client-owner", at: NOW,
      contentHash: s.view.hash });
    expect(a).toMatchObject({ ok: true, post: { status: "approved" } });
    expect(a.ok && isApproved(a.post)).toBe(true);
  });
  it("a post that was never shown cannot be approved", () => {
    const r = approve(draft(EN, "p1"), { by: "client-owner", at: NOW,
      contentHash: "x" });
    expect(r).toMatchObject({ ok: false, code: "not-shown" });
  });
  it("only the client owner approves, not our team or an agent", () => {
    const s = shown();
    for (const by of ["account-manager", "agent", "client-staff"]) {
      expect(approve(s.post, { by, at: NOW, contentHash: s.view.hash }))
        .toMatchObject({ ok: false, code: "approver-wrong" });
    }
  });
  it("an approval of other words is stale", () => {
    const s = shown();
    const r = approve(s.post, { by: "client-owner", at: NOW,
      contentHash: "0".repeat(64) });
    expect(r).toMatchObject({ ok: false, code: "approval-stale" });
    const changed = { ...s.post, title: "Changed after showing" };
    expect(approve(changed, { by: "client-owner", at: NOW,
      contentHash: s.view.hash })).toMatchObject({ code: "approval-stale" });
  });
  it("sent back with a note, it is a draft again", () => {
    const r = requestChanges(shown().post, "Say 9am");
    expect(r).toMatchObject({ ok: true, post: { status: "draft",
      note: "Say 9am" } });
    expect(requestChanges(shown().post, " ")).toMatchObject({
      code: "note-empty" });
    expect(requestChanges(draft(EN, "p1"), "x")).toMatchObject({
      code: "not-shown" });
  });
  it("an edit after approval voids it and needs a new approval", () => {
    const e = editPost(approved(EN, "p1"), { title: "Ramadan hours" });
    expect(e.ok && isApproved(e.post)).toBe(false);
    expect(e.ok && markPublished(e.post)).toMatchObject({ ok: false });
  });
  it("a forged status or approval does not count", () => {
    const a = approved(EN, "p1");
    expect(isApproved({ ...a, title: "Not what was approved" })).toBe(false);
    expect(isApproved({ ...draft(EN, "p1"), status: "approved" }))
      .toBe(false);
    expect(isApproved({ ...a, approval: { ...a.approval!,
      by: "agent" as never } })).toBe(false);
  });
  it("an Arabic post goes the same way", () => {
    expect(isApproved(approved(AR, "p2"))).toBe(true);
  });
  it("an approved post is not shown again, only edited", () => {
    expect(showToClient(SITE, approved(EN, "p1"))).toMatchObject({
      ok: false, code: "already-approved" });
  });
});
