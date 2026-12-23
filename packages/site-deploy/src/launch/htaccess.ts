// The client's own .htaccess is never replaced: our rules go in a marked
// block after theirs.
import type { Backup, SiteFile } from "../adapter";

const BEGIN = "# BEGIN MubinFlow", END = "# END MubinFlow";
const BLOCK = new RegExp(`\\n*${BEGIN}[\\s\\S]*?${END}\\n?`, "g");
const HTACCESS = /(^|\/)\.htaccess$/i;
// One letter for each byte: their file may be in any charset.
const read = (b: Uint8Array) => Buffer.from(b).toString("latin1");
const trim = (s: string) => s.replace(/[ \t\r\n]+$/, "");

export function mergeHtaccess(files: SiteFile[], backup: Backup):
  SiteFile[] {
  return files.flatMap((f) => {
    if (!HTACCESS.test(f.path)) return [f];
    // one we could not read whole is left exactly as it is
    if (backup.uncopied?.includes(f.path)) return [];
    const theirs = backup.files.find((x) => x.path === f.path);
    const kept = theirs ? trim(read(theirs.bytes).replace(BLOCK, ""))
      : "";
    const ours = `${BEGIN}\n${trim(read(f.bytes))}\n${END}\n`;
    return [{ path: f.path, bytes: new Uint8Array(Buffer.from(
      kept ? `${kept}\n\n${ours}` : ours, "latin1")) }];
  });
}
