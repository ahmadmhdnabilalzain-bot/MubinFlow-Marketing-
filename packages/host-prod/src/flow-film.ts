// Reads one film of the film flow from its folder: `<asset>.mp4` and the
// journal record written beside it. A flow run for a plan asset takes
// the asset's id as its own, which is how the two meet.
import fs from "node:fs";
import path from "node:path";

export const flowFilmReader = (dirOf: (client: string, piece: string) =>
  string) => async (client: string, piece: string, asset: string) => {
  const base = path.join(dirOf(client, piece), asset);
  if (!fs.existsSync(`${base}.mp4`)
    || !fs.existsSync(`${base}.record.json`)) return null;
  return { bytes: new Uint8Array(fs.readFileSync(`${base}.mp4`)),
    record: JSON.parse(fs.readFileSync(`${base}.record.json`, "utf8")) as
      unknown };
};
