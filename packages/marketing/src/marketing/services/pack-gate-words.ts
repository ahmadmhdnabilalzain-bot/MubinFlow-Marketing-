// The pack checks of words: Arabic text, promises, captions, headlines
// and search ads. Each takes the loaded script and a submitted body and
// says what must be mended, what is advice, and what it could not check.
import {
  arabicPieces, assetsOf, list, rec, str, type Body,
} from "./pack-gate-pieces";

export type Found = { faults: string[]; advice: string[]; missing: string[] };
// The pack scripts are plain JavaScript with no types of their own.
type Script = Record<string, (...a: any[]) => any>;
export type Adapter = (mod: Script, body: Body, artifact: string) => Found;

export const none = (): Found => ({ faults: [], advice: [], missing: [] });

type Arabic = ReturnType<typeof arabicPieces>[number];
const eachArabic = (run: (m: Script, p: Arabic, f: Found) => void):
  Adapter => (m, body, artifact) => {
  const f = none();
  for (const p of arabicPieces(artifact, body)) run(m, p, f);
  return f;
};

/** Promise words stand in English too, so every line is read. */
function everyLine(artifact: string, body: Body) {
  if (artifact === "copy-deliverable") {
    return assetsOf(body).flatMap((a) =>
      [...a.headlines, ...a.bodies, a.action].filter(Boolean)
        .map((text) => ({ where: a.heading, text })));
  }
  return list(body.pages).flatMap((p) => [str(p.english), str(p.arabic)]
    .filter(Boolean).map((text) => ({ where: str(p.path), text })));
}

const PLATFORMS: [RegExp, string][] = [[/instagram/i, "instagram"],
  [/linkedin/i, "linkedin"], [/tiktok/i, "tiktok"], [/threads/i, "threads"],
  [/\bX post\b|twitter/i, "x"]];

const caption: Adapter = (m, body) => {
  const f = none();
  for (const a of assetsOf(body).filter((x) => /caption/i.test(x.said))) {
    const platform = PLATFORMS.find(([re]) => re.test(a.said))?.[1];
    if (!platform) {
      f.missing.push(`${a.heading}: the platform is not named in its `
        + "heading or placement");
      continue;
    }
    const r = m.check!({ platform, text: a.bodies.join("\n\n") });
    for (const flag of r.flags as string[]) {
      const hard = ["over-limit", "too-many-hashtags",
        "mixed-script-block"].includes(flag);
      (hard ? f.faults : f.advice).push(`${a.heading}: the ${platform} `
        + `caption: ${flag.replaceAll("-", " ")} (${r.length} characters, `
        + `${r.hashtags} hashtags)`);
    }
  }
  return f;
};

const ON_PICTURE = /\b(static|picture|poster|on-image|image ad|post image)\b/i;

/** Settled (ANSWERS.md): 7 words at most on a static ad or post
 * picture; on a website 2 to 4 is an aim and approved words stand. */
const headline: Adapter = (m, body, artifact) => {
  const f = none();
  if (artifact === "website-copy") {
    const h = rec(rec(body.firstScreen).headline);
    if (!str(h.en)) return f;
    const row = { en: str(h.en), ar: str(h.ar) };
    for (const x of m.checkLine!(row) as string[]) {
      (/Arabic line|no Arabic/.test(x) ? f.faults : f.advice)
        .push(`first screen headline: ${x}`);
    }
    if (row.en.trim().split(/\s+/).length > 4) {
      f.advice.push("first screen headline: aim for 2 to 4 words, unless "
        + "these words were approved");
    }
    return f;
  }
  for (const a of assetsOf(body).filter((x) => ON_PICTURE.test(x.said))) {
    for (const words of a.headlines) {
      const got = m.checkLine!({ en: words, ar: "" }, { maxWords: 7 });
      for (const x of got as string[]) {
        if (x === "no Arabic line") continue;
        const hard = /has \d+ words|more than one/.test(x);
        (hard ? f.faults : f.advice).push(`${a.heading}: the headline on the `
          + `picture "${words}": ${x}${hard ? " (7 words at most)" : ""}`);
      }
    }
  }
  return f;
};

const SEARCH_AD = /google search|responsive search|\brsa\b|_rsa_/i;

const searchAd: Adapter = (m, body) => {
  const f = none();
  for (const a of assetsOf(body).filter((x) => SEARCH_AD.test(x.said))) {
    const texts = (l: string[]) => l.map((text) => ({ text }));
    const r = m.checkAssets!({ rsa: { headlines: texts(a.headlines),
      descriptions: texts(a.bodies) } });
    f.faults.push(...(r.errors as string[]).map((x) => `${a.heading}: `
      + `search ad: ${x}`));
  }
  return f;
};

export const WORD_GATES: Record<string, Adapter> = {
  "arabic-editor/text-hygiene": eachArabic((m, p, f) => {
    for (const x of m.scan!(p.text)) {
      (x.severity === "error" ? f.faults : f.advice)
        .push(`${p.where}: ${x.detail} (at "${x.text}")`);
    }
  }),
  "arabic-editor/translated-tells": eachArabic((m, p, f) => {
    for (const h of m.scan!(p.text).hits) {
      f.advice.push(`${p.where}: reads as translated: ${h.note}`);
    }
  }),
  "arabic-editor/dialect-markers": eachArabic((m, p, f) => {
    // Settled: formal Arabic; a dialect only when asked, then any.
    if (p.register !== "msa") return;
    for (const x of m.scan!(p.text)) {
      const hard = x.kind === "avoid" && x.severity === "error";
      (hard ? f.faults : f.advice).push(`${p.where}: "${x.word}" is a `
        + `${x.variety} word in formal Arabic (${x.gloss})`);
    }
  }),
  "arabic-editor/sector-claims-scan": eachArabic((m, p, f) => {
    for (const h of m.scan!(p.text).hits) {
      (h.level <= 1 ? f.faults : f.advice)
        .push(`${p.where}: claim word "${h.match}": ${h.fix}`);
    }
  }),
  "copywriter/promise-check": (m, body, artifact) => {
    const f = none();
    for (const p of everyLine(artifact, body)) {
      for (const x of m.scanPromises!(p.text)) {
        f.faults.push(`${p.where}: absolute promise "${x.match}": say only `
          + "what can be kept");
      }
    }
    return f;
  },
  "social-media-manager/caption-check": caption,
  "creative-director/copy-lines": headline,
  "ppc-specialist/check-google-assets": searchAd,
};
