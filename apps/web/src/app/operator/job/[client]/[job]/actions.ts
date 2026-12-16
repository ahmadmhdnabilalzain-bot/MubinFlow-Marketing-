"use server";
import { redirect } from "next/navigation";
import { jobLiveCheck } from "../../../../../server/data/mine-job";
import { requireOperator } from "../../../../../server/seat";

/** The agency checks the deployed site live and files the result. */
export async function liveCheck(f: FormData) {
  const seat = await requireOperator();
  const client = String(f.get("client")), job = String(f.get("job"));
  const r = await jobLiveCheck(seat, client, job, f);
  const u = new URLSearchParams(r.ok ? { r: r.passed ? "passed" : "failed" }
    : { e: r.code ?? "other", m: String(r.message ?? "").slice(0, 200) });
  redirect(`/operator/job/${client}/${job}?${u}`);
}
