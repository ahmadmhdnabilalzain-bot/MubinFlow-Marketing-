// LEDGER 4wc, 4ga, 4gc: talent can register in the launch app, at
// /join/creator (UGC) and /join/shooter (photo and video). This fails
// if either sign-up page goes, or the route serves another kind.
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("../src/server/signup", () => ({
  signupWorld: async () => { throw new Error("no world in this test"); } }));
vi.mock("next/navigation", () => ({
  notFound: () => { throw new Error("not-found"); },
  redirect: () => { throw new Error("redirect"); } }));

const open = async (kind: string) => {
  const { default: Join } = await import("../src/app/join/[kind]/page");
  return Join({ params: Promise.resolve({ kind }),
    searchParams: Promise.resolve({}) });
};

describe("the talent sign-up pages", () => {
  it.each([["creator", "Join as a UGC creator"],
    ["shooter", "Join as a photographer or videographer"]])(
    "serves /join/%s", async (kind, title) => {
      const page = await open(kind) as ReactElement<{ title: string }>;
      expect(page.props.title).toBe(title);
    });
  it("serves no other kind", async () => {
    await expect(open("client")).rejects.toThrow("not-found");
  });
});
