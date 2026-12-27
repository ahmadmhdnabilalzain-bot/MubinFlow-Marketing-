"use server";
// What the client does with their profile: the seat's own only.
import { heard } from "../../../server/heard";
import { marketingCardRefusal } from "@payroll/marketing/marketing";
import {
  MARKETING_DOSSIER_AREAS, type MarketingDossierArea,
} from "@payroll/contract";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { changeProfileFor } from "../../../server/profile-view";
import type { ProfileAct } from "../../../server/profile-node";
import { requireClientPerson } from "../../../server/seat";

const text = (f: FormData, name: string, max: number) =>
  String(f.get(name) ?? "").trim().slice(0, max);

function refuseCard(f: FormData) {
  if (marketingCardRefusal(String(f.get("say") ?? ""))) {
    redirect("/client/profile?e=card-number-refused");
  }
}

async function act(a: ProfileAct) {
  const seat = await requireClientPerson();
  await heard(seat.client, "profile",
    "say" in a ? String(a.say) : "");
  await changeProfileFor(seat, seat.client, a);
  revalidatePath("/client/profile");
}

const byId = (kind: "remove" | "confirm" | "remove-document",
  f: FormData) => act({ kind, id: text(f, "id", 80) });

export const removeLine = async (f: FormData) => byId("remove", f);
export const confirmLine = async (f: FormData) => byId("confirm", f);
export const removeDocument = async (f: FormData) =>
  byId("remove-document", f);

export async function changeLine(f: FormData) {
  refuseCard(f);
  const say = text(f, "say", 4000);
  if (say) await act({ kind: "change", id: text(f, "id", 80), say });
}

export async function addLine(f: FormData) {
  refuseCard(f);
  const say = text(f, "say", 1200);
  const area = text(f, "area", 40) as MarketingDossierArea;
  if (!say || !MARKETING_DOSSIER_AREAS.includes(area)) return;
  await act({ kind: "add", area, say,
    product: text(f, "product", 120) || undefined });
}
