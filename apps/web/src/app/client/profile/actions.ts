"use server";
// What the client does with their profile: the seat's own only.
import { heard } from "../../../server/heard";
import { marketingCardRefusal } from "@payroll/marketing/marketing";
import {
  MARKETING_DOSSIER_AREAS, type MarketingDossierArea,
} from "@payroll/contract";
import { tooLong } from "@payroll/marketing-client-api/limits";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { changeProfileFor } from "../../../server/profile-view";
import type { ProfileAct } from "../../../server/profile-node";
import { requireClientPerson } from "../../../server/seat";

const text = (f: FormData, name: string) =>
  String(f.get(name) ?? "").trim();

function refuseWords(f: FormData) {
  const say = String(f.get("say") ?? "");
  if (marketingCardRefusal(say)) {
    redirect("/client/profile?e=card-number-refused");
  }
  if (tooLong(say)) redirect("/client/profile?e=too-long");
}

async function act(a: ProfileAct) {
  const seat = await requireClientPerson();
  await heard(seat.client, "profile",
    "say" in a ? String(a.say) : "");
  await changeProfileFor(seat, seat.client, a);
  revalidatePath("/client/profile");
}

const byId = (kind: "remove" | "confirm" | "remove-document",
  f: FormData) => act({ kind, id: text(f, "id") });

export const removeLine = async (f: FormData) => byId("remove", f);
export const confirmLine = async (f: FormData) => byId("confirm", f);
export const removeDocument = async (f: FormData) =>
  byId("remove-document", f);

export async function changeLine(f: FormData) {
  refuseWords(f);
  const say = text(f, "say");
  if (say) await act({ kind: "change", id: text(f, "id"), say });
}

export async function addLine(f: FormData) {
  refuseWords(f);
  const say = text(f, "say");
  const area = text(f, "area") as MarketingDossierArea;
  if (!say || !MARKETING_DOSSIER_AREAS.includes(area)) return;
  await act({ kind: "add", area, say,
    product: text(f, "product") || undefined });
}
