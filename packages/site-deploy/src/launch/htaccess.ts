// The client's own .htaccess is never replaced: our rules go in a marked
// block after theirs.
import type { Backup, SiteFile } from "../adapter";

const BEGIN = "# BEGIN MubinFlow", END = "# END MubinFlow";
const BLOCK = new RegExp(`\\n*${BEGIN}[\\s\\S]*?${END}\\n?`, "g");
const HTACCESS = /(^|\/)\.htaccess$/i;
const read = (b: Uint8Array) => new TextDecoder().decode(b);

export function mergeHtaccess(files: SiteFile[], backup: Backup):
  SiteFile[] {
  return files.flatMap((f) => {
    if (!HTACCESS.test(f.path)) return [f];
    // one we could not read whole is left exactly as it is
    if (backup.uncopied?.includes(f.path)) return [];
    const theirs = backup.files.find((x) => x.path === f.path);
    const kept = theirs ? read(theirs.bytes).replace(BLOCK, "").trimEnd()
      : "";
    const ours = `${BEGIN}\n${read(f.bytes).trimEnd()}\n${END}\n`;
    return [{ path: f.path, bytes: new TextEncoder().encode(
      kept ? `${kept}\n\n${ours}` : ours) }];
  });
}
