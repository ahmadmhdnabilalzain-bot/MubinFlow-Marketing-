// SFTP or FTP through a client the host supplies (the package brings
// no SSH library of its own). The account is limited to one folder, so
// staging is a protected subfolder of it.
import type { HostAdapter, SiteFile } from "../adapter";
import { fileHost, type FileOps } from "../fileHost";
import { protectedStagingFiles } from "../staging";

/** What the host's SFTP client must offer. Paths are as the server
 * sees them; a listed directory ends in "/". */
export interface SftpClient extends FileOps {
  close(): Promise<void>;
}
export type SftpConn = {
  host: string; port: number; username: string; secret: string;
};
export type SftpFactory = (c: SftpConn) => SftpClient;

export type SftpOptions = {
  facts: Record<string, string>; secret: string; connect: SftpFactory;
  review: { user: string; pass: string };
};

export function sftpAdapter(o: SftpOptions): HostAdapter {
  const f = o.facts;
  const client = o.connect({ host: f["host"] ?? "",
    port: Number(f["port"] ?? 22), username: f["username"] ?? "",
    secret: o.secret });
  const root = f["folder"] ?? "/";
  const guard: SiteFile[] = protectedStagingFiles(o.review.user,
    o.review.pass, `${root.replace(/\/$/, "")}/_staging/.htpasswd`);
  return fileHost({ type: "sftp", platform: "sftp", root, ops: client,
    stagingDir: "_staging", stagingGuard: guard, broad: false });
}
