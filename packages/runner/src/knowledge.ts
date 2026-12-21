// Ranked search over the sections of an agent's packs and of its own
// role file (LEDGER 4lp). The sections come from the generated index
// (`knowledge-index/<pack>.json`, written by `npm run gen`); the text
// of each is read from its file, whose hash must match the index.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  Bm25, hashOf, queryTerms, sectionsOf, tagsOf, terms,
} from "../../../tools/lib/knowledge-search.mjs";
import { INDEX_DIR, indexPath } from "../../../tools/lib/knowledge-index.mjs";
import { passes, type Filter, type Meta }
  from "../../../tools/lib/knowledge-meta.mjs";
import { corpusLookup } from "../../../tools/lib/retrieval-corpus.mjs";
import type { RerankInfo } from "../../../tools/lib/rerank-client.mjs";
import { denseKit, type DenseInfo } from "../../../tools/lib/hybrid.mjs";
import { WEAK_LINE, agenticSearch, type StepContext }
  from "../../../tools/lib/search-loop.mjs";
import type { AgentPack } from "./definition";

/** The pack that holds the agent's own role file. */
export const ROLE_PACK = "my-role";
export const ROLE_FILE = "role.md";

/** A refusal the model reads as data. */
export class KnowledgeRefusal extends Error {}

/** One searchable section of a pack file. */
export type Section = {
  path: string; heading: string; tags: string[]; text: string;
  start: number; end: number;
  /** The section's id, metadata and free label (W-RETRIEVAL). */
  id?: string; meta?: Meta; label?: string; esha?: string;
};

type IndexFile = { file: string; hash: string; tags: string[];
  sections: [number, number, string][] };
type IndexDoc = { dirs: { dir: string; files: IndexFile[] }[] };

function cut(text: string, entry: IndexFile, at: string): string[] {
  if (hashOf(text) !== entry.hash) {
    throw new KnowledgeRefusal(`the knowledge index is out of date for ${
      at}; run npm run gen`);
  }
  const lines = text.split("\n");
  if (lines.at(-1) === "") lines.pop();
  return lines;
}

/** The pack's key in the index: its folder from `skills/`, so a pack
 * held under a folder is `external/<id>` where its id is `<id>`. */
const keyOf = (root: string, pack: AgentPack): string => path.relative(
  path.join(root, "skills"), pack.dir).split(path.sep).join("/");

/** The sections of one pack, from its index and its files. */
export function packSections(root: string, pack: AgentPack): Section[] {
  const key = keyOf(root, pack);
  const file = path.join(root, indexPath(key));
  if (!existsSync(file)) {
    throw new KnowledgeRefusal(`no knowledge index for ${pack.id}; run npm `
      + `run gen (${INDEX_DIR}/)`);
  }
  const idx = JSON.parse(readFileSync(file, "utf8")) as IndexDoc;
  const out: Section[] = [];
  for (const d of idx.dirs) {
    for (const f of d.files) {
      const rel = d.dir === "" ? f.file : `${d.dir}/${f.file}`;
      if (pack.hide?.(rel)) continue;
      const lines = cut(readFileSync(path.join(pack.dir, rel), "utf8"), f,
        `${pack.id}/${rel}`);
      const heads = f.sections;
      const starts = heads[0] && heads[0][0] === 1 ? heads
        : [[1, 0, ""] as [number, number, string], ...heads];
      starts.forEach(([start], i) => {
        const end = (starts[i + 1]?.[0] ?? lines.length + 1) - 1;
        const text = lines.slice(start - 1, end).join("\n");
        const heading = lines[start - 1]?.replace(/^#+\s*/, "").trim() ?? "";
        if (text.trim() !== "") out.push({ path: `${pack.id}/${rel}`,
          heading: starts[i]?.[1] === 0 ? "" : heading,
          tags: f.tags, text, start, end });
      });
    }
  }
  return out;
}

/** The sections of the agent's role file (its body, as written). */
export function roleSections(body: string): Section[] {
  const lines = body.split("\n");
  return sectionsOf(body).map((s) => ({ path: `${ROLE_PACK}/${ROLE_FILE}`,
    heading: s.heading, tags: tagsOf(body, 4), start: s.start, end: s.end,
    text: lines.slice(s.start - 1, s.end).join("\n") }))
    .filter((s: Section) => s.text.trim() !== "");
}

/** Gives each section its id, metadata and free label, read from the
 * same index by the shared corpus (tools/lib/retrieval-corpus.mjs). */
function labelled(root: string, pack: AgentPack, secs: Section[]):
  Section[] {
  const by = corpusLookup(root);
  // the corpus names a section by its pack's key, the model by its id
  const key = keyOf(root, pack);
  return secs.map((s) => {
    const d = by.get(`${key}${s.path.slice(pack.id.length)}:${s.start}`);
    return d ? { ...s, id: d.id, meta: d.meta, label: d.label,
      esha: d.esha } : s;
  });
}

// Sections of a pack are read once per process, whatever the agent.
const CACHE = new Map<string, Section[]>();
// The ranked index of an agent (its packs and role file) is built once
// per process too: it is read-only, and building it for each run was
// most of the time of a walk.
const INDEX = new Map<string, { docs: Section[]; bm: Bm25<Section> }>();

/** The searchable knowledge of one agent. */
export class Knowledge {
  private readonly docs: Section[];
  private readonly bm: Bm25<Section>;
  readonly hits_ = new Set<string>();
  private readonly secs = new Map<string, string>();
  private scope: Filter | undefined;
  private readonly cache: Map<string, number>;
  /** Whether the searches were reranked, and why not when they were
   * not (kept on the step's record, never silent). */
  rerank: RerankInfo | undefined;
  /** Whether the meaning search was fused in, and why not. */
  dense: DenseInfo | undefined;
  private readonly root: string;
  private ctx: StepContext = {};

  constructor(root: string, packs: AgentPack[], roleBody: string,
    rerankCache: Map<string, number> = new Map()) {
    this.cache = rerankCache;
    this.root = root;
    const shut: string[] = [];
    const docs = packs.flatMap((p) => {
      const k = `${root}\u0000${p.dir}`;
      // cached whole: a pack's hidden files belong to the job, not to it
      const { hide: _open, ...whole } = p;
      const got = CACHE.get(k) ?? labelled(root, p, packSections(root,
        whole));
      CACHE.set(k, got);
      if (!p.hide) return got;
      const rel = (s: Section) => s.path.slice(p.id.length + 1);
      shut.push(...new Set(got.filter((s) => p.hide?.(rel(s)))
        .map((s) => s.path)));
      return got.filter((s) => !p.hide?.(rel(s)));
    });
    const key = `${root}\u0000${packs.map((p) => p.dir).join("\u0001")}`
      + `\u0000${shut.sort().join("\u0001")}\u0000${roleBody}`;
    let built = INDEX.get(key);
    if (!built) {
      const all = [...docs, ...roleSections(roleBody)];
      built = { docs: all, bm: new Bm25(all) };
      INDEX.set(key, built);
    }
    this.docs = built.docs;
    this.bm = built.bm;
  }

  /** What the step knows of itself (its artifact, name, step, sector),
   * from which the agent's searches are rewritten. */
  setStepContext(c: StepContext): void { this.ctx = c; }

  /** The files a search has put in front of the model. */
  filesHit(): string[] { return [...this.hits_].sort(); }

  /** The sections a search has put in front of the model, as
   * { id, sha }: what the step's record keeps, and what its reviewer
   * is given (LEDGER 4vc). */
  sectionsHit(): { id: string; sha: string }[] {
    return [...this.secs].map(([id, sha]) => ({ id, sha }))
      .sort((a, b) => (a.id < b.id ? -1 : 1));
  }

  /** Limits every search to the sections that pass the filter the
   * order and the step give (service, segment, channel, asset kind). */
  setScope(f: Filter | undefined): void { this.scope = f; }

  // a section of a pack with no metadata is closed to any scope: only
  // the agent's own role file has none by design
  private keep = (s: Section): boolean => !this.scope
    || (s.meta ? passes(s.meta, this.scope)
      : s.path.startsWith(`${ROLE_PACK}/`));

  private seen(d: Section): void {
    this.hits_.add(d.path);
    if (d.id) this.secs.set(d.id, hashOf(d.text));
  }

  /** The best sections that pass `keep`, for the host's own use. */
  rank(query: string, keep: (s: Section) => boolean, limit: number):
    Section[] {
    const docs = this.docs.filter((d) => keep(d) && this.keep(d));
    return new Bm25(docs).search(query, limit).map((h) => {
      this.seen(h.doc);
      return h.doc;
    });
  }

  /** The sections of the role file. */
  roleOnly(): Section[] {
    return this.docs.filter((d) => d.path.startsWith(`${ROLE_PACK}/`));
  }

  private pick(query: string, pack: string | undefined, n: number) {
    const where = pack ? this.docs.filter((d) => d.path
      .startsWith(`${pack}/`)) : this.docs;
    if (pack && where.length === 0) {
      throw new KnowledgeRefusal(`no such skill: ${pack}`);
    }
    return (pack ? new Bm25(where) : this.bm).search(query, n, this.keep);
  }

  private render(hits: { doc: Section }[], query: string): string {
    if (hits.length === 0) return "(no section matches; try other words)";
    return hits.map((h, i) => {
      this.seen(h.doc);
      const head = `${i + 1}. ${h.doc.path}:${h.doc.start}-${h.doc.end}`
        + `${h.doc.heading ? ` | ${h.doc.heading}` : ""}`;
      return i < 3 ? `${head}\n${excerpt(h.doc, query)}` : head;
    }).join("\n\n");
  }

  /** The `limit` best sections for a question, as text for the model:
   * path, lines, heading, and the best lines of the three best. */
  search(query: string, pack?: string, limit = 5): string {
    return this.render(this.pick(query, pack, Math.min(Math.max(limit, 1),
      8)), query);
  }

  /** The agent's search: the ask and up to three rewrites from the
   * synonym map and the step's own words, by words and by meaning,
   * fused, the best 50 reranked against the ask. A stage whose runtime
   * or index is missing is skipped; `dense` and `rerank` say why. A weak
   * best match adds a line telling the agent to ask in other words. */
  async searchRanked(query: string, pack?: string, limit = 5):
    Promise<string> {
    const n = Math.min(Math.max(limit, 1), 8);
    const where = pack ? this.docs.filter((d) => d.path
      .startsWith(`${pack}/`)) : this.docs;
    if (pack && where.length === 0) {
      throw new KnowledgeRefusal(`no such skill: ${pack}`);
    }
    const r = await agenticSearch(query, { docs: where,
      bm: pack ? new Bm25(where) : this.bm, keep: this.keep,
      kit: denseKit(this.root), cache: this.cache, ctx: this.ctx });
    this.dense = r.dense;
    this.rerank = r.rerank;
    const text = this.render(r.hits.slice(0, n), query);
    return r.weak ? `${text}\n\n${WEAK_LINE}` : text;
  }
}

const MAX_EXCERPT = 900;

/** The lines of a section around the one that fits the query best. */
export function excerpt(s: Section, query: string): string {
  const q = queryTerms(query);
  const lines = s.text.split("\n");
  if (s.text.length <= MAX_EXCERPT) return s.text;
  let best = 0;
  let top = -1;
  lines.forEach((l, i) => {
    const low = new Set(terms(l));
    let n = 0;
    for (const [t, w] of q) if (low.has(t)) n += w;
    if (n > top) { top = n; best = i; }
  });
  const from = Math.max(0, best - 2);
  let out = `[excerpt from line ${s.start + from}]`;
  for (const l of lines.slice(from)) {
    if (out.length + l.length + 1 > MAX_EXCERPT) break;
    out += `\n${l}`;
  }
  return out;
}
