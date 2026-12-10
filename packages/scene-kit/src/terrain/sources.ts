// Every open-data source we may call: its terms, its attribution, and
// whether it may be fetched in bulk. Credits are built from here only.
export type SourceId = "terrarium" | "osm-vector" | "osm-tiles"
  | "user-imagery";

export interface Source {
  id: SourceId; name: string; licence: string; attribution: string;
  url: string; bulkOk: boolean; commercialOk: boolean; note: string;
}

export const SOURCES: Record<SourceId, Source> = {
  terrarium: { id: "terrarium", name: "Terrain Tiles (Terrarium)",
    licence: "open, per-dataset terms",
    attribution: "Terrain Tiles on AWS: https://registry.opendata.aws/"
      + "terrain-tiles/ . Elevation from SRTM, ASTER GDEM, GMTED2010 and "
      + "other public datasets; see the Mapzen terrain tiles attribution.",
    url: "https://s3.amazonaws.com/elevation-tiles-prod/terrarium",
    bulkOk: true, commercialOk: true,
    note: "Public AWS open-data bucket; no key; attribution required." },
  "osm-vector": { id: "osm-vector", name: "OpenStreetMap data (Overpass)",
    licence: "ODbL 1.0",
    attribution: "© OpenStreetMap contributors, ODbL 1.0: "
      + "https://www.openstreetmap.org/copyright",
    url: "https://overpass-api.de/api/interpreter",
    bulkOk: true, commercialOk: true,
    note: "Share-alike applies to a published database of the data; a "
      + "render is a produced work and needs the credit only." },
  "osm-tiles": { id: "osm-tiles", name: "OpenStreetMap standard tiles",
    licence: "ODbL data, tile usage policy",
    attribution: "© OpenStreetMap contributors",
    url: "https://tile.openstreetmap.org",
    bulkOk: false, commercialOk: true,
    note: "The tile usage policy forbids bulk download: capped to a few "
      + "tiles and needs a real User-Agent. Prefer our own ground "
      + "texture drawn from the vector data." },
  "user-imagery": { id: "user-imagery", name: "Imagery supplied by the user",
    licence: "the supplier's licence",
    attribution: "Imagery © its supplier (stated by the user)",
    url: "", bulkOk: true, commercialOk: false,
    note: "We never fetch satellite imagery ourselves: most providers "
      + "forbid it. The user supplies a file and states its licence." },
};

export const MAX_TILE_FETCH = { terrarium: 64, "osm-tiles": 6 } as const;

export interface Credit { source: SourceId; text: string; url: string }

/** Credits for the sources a build used, deduplicated, stable order. */
export function creditsFor(used: SourceId[], extra?: string): Credit[] {
  const out: Credit[] = [];
  for (const id of [...new Set(used)].sort()) {
    const s = SOURCES[id];
    out.push({ source: id, text: id === "user-imagery" && extra
      ? extra : s.attribution, url: s.url });
  }
  return out;
}

export const creditLine = (c: Credit[]): string =>
  c.map((x) => x.text.split(".")[0]).join(" | ");
