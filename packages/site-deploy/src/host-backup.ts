// Some routes (cPanel, SFTP) cannot copy a picture or a font
// faithfully. Before a publish overwrites one, a person confirms that
// the host's own backup is made; who and when is kept. With no such
// overlap a publish goes on by itself.
import type { MarketingHostBackupConfirm } from "@payroll/contract";
import type { MarketingStore } from "@payroll/marketing/marketing";
import { type Answer, ok, refuse } from "./answer";
import type { Backup, SiteFile } from "./adapter";
import type { HostRef } from "./credential";

export type BackupConfirm = MarketingHostBackupConfirm;

/** The host and the folder on it: a confirmation for one folder says
 * nothing of another. */
export const hostKey = (h: HostRef): string => `${h.type}:${[
  h.facts["host"] ?? h.ref, h.facts["cpanelUser"], h.facts["docroot"],
  h.facts["folder"], h.facts["username"]]
  .filter(Boolean).join("|")}`;

/** Files on the host that this publish would overwrite and that the
 * restore point does not hold. */
export function atRisk(backup: Backup, files: SiteFile[]): string[] {
  const sent = new Set(files.map((f) => f.path.toLowerCase()));
  return (backup.uncopied ?? []).filter((p) => sent.has(p.toLowerCase()));
}

/** What a refusal carries, for the client to confirm all of it. */
export type BackupAsk = { files: string[]; hostKey: string;
  attempt?: string; stamps?: Record<string, string> };

export function hostBackupGate(
  i: { host: HostRef; backup: Backup; files: SiteFile[];
    hostBackups?: BackupConfirm[];
    /** The publish this is; a confirmation for another does not count. */
    attempt?: string },
): Answer {
  const mine = (i.hostBackups ?? []).filter((c) =>
    c.client === i.host.client && c.host === hostKey(i.host)
    && (i.attempt === undefined || c.attempt === i.attempt));
  // a file is covered only as it stood when the person confirmed it
  const stamps = i.backup.stamps ?? {};
  const covered = (p: string) => mine.some((c) => c.files.includes(p)
    && (!stamps[p] || c.stamps?.[p] === stamps[p]));
  const risked = atRisk(i.backup, i.files);
  const open = risked.filter((p) => !covered(p));
  if (!open.length) return ok({});
  const named = open.slice(0, 5).join(", ");
  const ask: BackupAsk = { files: risked, hostKey: hostKey(i.host),
    ...(i.attempt ? { attempt: i.attempt } : {}),
    ...(i.backup.stamps ? { stamps: Object.fromEntries(risked.map((p) =>
      [p, stamps[p] ?? ""])) } : {}) };
  return { ...refuse("host-backup-needed", `${open.length} files on the `
    + `host would be overwritten and cannot be copied (${named}). Make a `
    + "backup in the host's own control panel, then confirm it.",
  "client"), ...ask };
}

/** Keeps a person's confirmation; an agent or the system cannot give
 * one. */
export async function confirmHostBackup(
  store: MarketingStore,
  i: { host: HostRef; files: string[]; now: number;
    by: { kind: string; id: string }; attempt?: string | undefined;
    stamps?: Record<string, string> | undefined },
): Promise<Answer<{ confirm: BackupConfirm }>> {
  const { kind, id } = i.by;
  if (kind !== "person" && kind !== "client") {
    return refuse("person-needed",
      "only a person can confirm the host's backup", "client");
  }
  const confirm: BackupConfirm = { client: i.host.client,
    host: hostKey(i.host), by: { kind, id },
    at: new Date(i.now).toISOString(), files: i.files,
    ...(i.attempt ? { attempt: i.attempt } : {}),
    ...(i.stamps ? { stamps: i.stamps } : {}) };
  const made = await store.create(i.host.client, "host-backup", confirm);
  if (!made.ok) return refuse("not-kept",
    "the confirmation was not kept: try again", "retry");
  return ok({ confirm });
}

export async function hostBackups(
  store: MarketingStore, h: HostRef,
): Promise<BackupConfirm[]> {
  const r = await store.list(h.client, "host-backup",
    (c) => c.host === hostKey(h));
  return r.ok ? r.records.map((x) => x.record) : [];
}
