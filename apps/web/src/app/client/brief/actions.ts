"use server";
// One click on Approve: the intake chat's own approve path (LEDGER 4qp).
import { redirect } from "next/navigation";
import { runChat } from "../../../server/chat";
import { requireClientPerson } from "../../../server/seat";

export async function approveBrief() {
  const seat = await requireClientPerson();
  const r = await runChat({ kind: "approve", client: seat.client,
    service: "website" }); // this page is the website's brief
  redirect(r.ok ? "/client/brief?r=ok" : "/client/brief?e=" + (r.code
    ?? "other"));
}
