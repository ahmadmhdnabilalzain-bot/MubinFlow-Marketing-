// A folder that one program writes and another reads: the server and the
// web app start in different folders, so it is named by its variable, as
// an absolute path, and there is no guess where it is not.
import path from "node:path";

export type KeptFolder = "MARKETING_ZIPS_DIR" | "MARKETING_BUILDS_DIR";

export function keptFolder(name: KeptFolder): string {
  const dir = process.env[name];
  if (!dir || !path.isAbsolute(dir)) {
    throw new Error(`${name} is not set to an absolute path: the files it `
      + "keeps would be lost to the program that reads them");
  }
  return dir;
}
