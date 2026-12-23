// The social order's doors to the rest of the product (LEDGER 4rr, 4rs,
// 4sg, 4ry): the copywriter and the creative director on the runner
// (a model), pictures by Nano Banana 3 on fal, the senior matrix of
// org/approvals.json for the copy, and the delivery zip in the durable
// zip folder. The pieces and their pictures are kept under `base`
// (pieces/<client>/<order>/), so the client's screen can show them.
import { coverIds, drawCover } from './social-cover.mjs';
import { falDoor } from './social-people.mjs';
import { doorsOf, personOf, scenePrompt, sceneSet }
  from './social-scenes.mjs';
import { adultShot } from './adult-shot.mjs';
import { AgeRefused } from './people-age.mjs';
import { ideaFaults, tourFaults } from './social-idea.mjs';
import { strangerFaults } from './social-stranger.mjs';
import { backToIdeas, buyerFaults } from './social-buyer.mjs';
import { listFaults, standInFaults } from './social-piece-faults.mjs';
import { refusedFaults } from './social-refused.mjs';
import { claimFaults, positioningFaults } from './social-positioning.mjs';
import { commentSorter, keepLine, keptIdea, resumer }
  from './social-order-sorted.mjs';
import { bestLeft, buyerNo, VERSIONS } from './social-best.mjs';
import { safe } from './social-safe.mjs';
import { screensOf } from './social-layout.mjs';
import { withScreens } from './social-layout-screens.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { approve } from './approval-run.mjs';
import { loadApprovals } from './approvals.mjs';
import { pictureOrStandIn, jobDir } from './social-pictures.mjs';
import { REAL, filesOf, isFilm, makeFilm, motionReasons,
  sameMotion, seatFacts } from './social-film.mjs';
import { withUsage, ORDER_ID, writeOrderId }
  from './usage.mjs';
import { makeGenFilm } from './social-genfilm.mjs';
import { attachFile, filesText } from './social-motion-files.mjs';
import { requiredScriptReasons }
  from '../../packages/engine/src/marketing/ad-script.ts';
import { carryRetrieved, fileSheet, missingReasons, pictureReasons }
  from './plan-trace-seams.mjs';
import { picturePromptFaults } from './plan-picture.mjs';
import { designerNotes, designReasons, finishPost }
  from './social-order-design.mjs';
import { makeDesign } from './social-design.mjs';
import { defaultBrand, normaliseDesign } from './social-design-spec.mjs';
import { monthWriter, nextSeam, ofItsPiece } from './social-order-next.mjs';
import { socialMemory } from './social-order-memory.mjs';
import { inTerms } from './social-order-terms.mjs';
import { gateCopy, postingDays, writeBrief }
  from './social-order-text.mjs';

export { gateCopy, postingDays, writeBrief };
import { asImages, socialLook } from './seat-eyes.mjs';
import { describeFilm, MOTION_ROLE } from './motion-gemini.mjs';
import { contentZip } from '../../apps/web/src/server/content-zip.ts';
// The job calls deliver only once the order is paid (never before).
const afterPayment = true;
import { keepZip } from '../../apps/web/src/server/zip-store.ts';
import { inParallel } from './parallel.mjs';
import { inPiece } from './generation-lift.mjs';
import { arabicPass } from './social-arabic.mjs';
import { filmLanguageFaults, languagesOf, lostCaptions, namesOf,
  strayArabic }
  from './social-languages.mjs';
import { liveArabicGate } from './social-arabic-live.mjs';
import { layoutReasons, layoutStep, leftToDesigner, piecePictures,
  usesLayout } from './social-layout-seam.mjs';
import { bareCarousel, dropsSlides, pictureSteps }
  from './social-order-picture.mjs';
import { withActions } from './actions.mjs';
import { byPieceAgents, kindsOf, withPiece } from './action-steps.mjs';
import { receiptFaults } from './social-receipt.mjs';
import { directStep, mendOf, monitorsOf, reworded }
  from './social-direct.mjs';
import { lockStep, lockedShot } from './social-lock.mjs';
import { ownScenes } from './social-own-scene.mjs';
import { formOfWritten, makeTagged, PARALLEL }
  from './social-order-form.mjs';
import { sameScript, scriptOf, scriptPiece, scriptSeams }
  from './social-order-script.mjs';

const root = new URL('../../', import.meta.url).pathname;
/** The social order's seams. Every model call goes through the door:
 * it is made under the order's job, step, role and order id, so the
 * usage line records the rules and the brief it carried. */
const SCRIPT_KEPT = 'the fix would change the approved script: our '
  + 'team decides';
const DESIGNED = new Set(['post', 'carousel']);
// the change round a text answers: kept with it, so a stop in the middle
// takes the text up again instead of asking for another
const roundOf = (p) => `${p.revised ?? 0} ${p.request}`;
// the idea the client passed over is kept with the piece by code, so no
// later piece comes back to it (4zd)
// one comment of the client refuses the one idea it was said of: what was
// later recorded under the same words was a draft of ours
export function refusedOf(campaigns) {
  const seen = new Map();
  for (const line of campaigns.flatMap((x) => x?.refused ?? [])) {
    const said = line.split(' (the client: ')[1] ?? line;
    if (!seen.has(said)) seen.set(said, line);
  }
  return [...seen.values()];
}
// the kept piece with only the named slides (1 is the cover) taken anew
export function mended(old, made, only) {
  const [copy, ...slides] = [old.design.copy, ...old.design.slides].map(
    (f, i) => (only.includes(i + 1)
      ? [made.design?.copy, ...made.design?.slides ?? []][i] ?? f : f));
  return { ...old, design: { ...old.design, copy, slides } };
}
// a draft nobody was shown is passed over, never called the client's refusal
export function passOver(w, old, request, shown = true) {
  const idea = old.campaign?.idea;
  if (!idea || !w.campaign || w.campaign.idea === idea) return;
  const line = shown
    ? `${idea} (the client: ${JSON.stringify(request)})` : idea;
  const before = [old.campaign.passedOver ?? [],
    w.campaign.passedOver ?? []].flat();
  w.campaign = { ...w.campaign,
    passedOver: [...new Set([...before, line])],
    refused: [...new Set([...old.campaign.refused ?? [],
      ...(shown ? [line] : [])])] };
}
const screened = (brand) => ({ ...brand, screens: screensOf(brand) });
const sameDesign = (a, b) => JSON.stringify(a.design ?? null)
  === JSON.stringify(b.design ?? null);

export function socialSeams({ agents: given, briefOf: plainBrief, base,
  platform, job, jobsRoot, spend, catalogue, motion = REAL,
  pictures = pictureOrStandIn, describe = describeFilm, genPorts,
  proof = false, brandOf, performanceOf, draw = makeDesign, trial,
  peopleDoor, metric, hashtags = false, memory = false,
  describePicture, filesOf: filesGiven, arabicGate,
  // a test's writer for the direction of the pictures
  directAsk,
  // the seat that finds the blank screens of a photographed monitor
  seeScreens,
  // who looks at a take to be locked: { ask, model }
  lockSeat,
  // the design agent: with one, every post and carousel is laid out for
  // its order (a test's own writer keeps the old family path)
  designer,
  // the stranger who sees only the cover (4zb); none in a test's order
  stranger,
  // the client's standing wishes and the app's open lessons (4zh)
  wishFaults, watchFor,
  // the buyer who reads the whole piece (4zd); likewise
  buyer,
  // three ideas and the buyer's choice before a piece is written
  ideas,
  // the reader of the client's comment: a mend or a no to the idea
  sorter,
  // may the maker's labelled stand-in pass as a piece? Only a test's
  standIns = pictures !== pictureOrStandIn }) {
  const agents = byPieceAgents(inTerms(carryRetrieved(given)));
  const jobOf = typeof job === 'function' ? job : () => job;
  // the client's own files (a 3D model, a Lottie, a Rive file, a clip),
  // attached on the order form: the writer is told their ids, the
  // steps that use them read them (pu-file-door, f-restyle)
  const clientFiles = async (c, o) => (await filesGiven?.(c, o)) ?? {};
  const catFor = async (c, o) => {
    const more = filesText(await clientFiles(c, o));
    return more ? `${catalogue ?? ''}${more}` : catalogue;
  };
  const door = async (step, role, c, o, fn) => {
    if (ORDER_ID.test(o)) {
      writeOrderId(jobDir(jobsRoot, jobOf(o)), o, 'social-content');
    }
    writeBrief(jobsRoot, o, await plainBrief(c, o),
      new Date().toISOString().slice(0, 10));
    return withUsage({ job: jobOf(o), step, role, order: o,
      service: 'social-content', root: jobsRoot }, fn);
  };
  const matrix = loadApprovals(root);
  const org = JSON.parse(fs.readFileSync(`${root}org/org.json`, 'utf8'));
  const names = org.agents.map((a) => a.id);
  const dir = (c, o) => path.join(base, 'pieces', c, o);
  const sidecar = (c, o, id) => path.join(dir(c, o), `${id}.json`);
  // what a buyer chose and what a buyer read are kept with the work
  const filed = (c, o, v) => {
    fs.mkdirSync(dir(c, o), { recursive: true });
    fs.appendFileSync(path.join(dir(c, o), 'buyer-readings.jsonl'),
      `${JSON.stringify(v)}\n`);
  };
  const written = (c, o, id) => JSON.parse(fs.readFileSync(
    sidecar(c, o, id), 'utf8'));
  // client memory (rules 4vc, 4vy): the agents read the history
  const mem = socialMemory({ on: memory, base, dir, written });
  const remembered = mem.briefWith(plainBrief);
  // the writer knows which product screens there are to show, so a slide
  // promises nothing its picture cannot prove
  const briefOf = async (c, o) => withScreens(await remembered(c, o),
    await brandOf?.(c, o));
  const brandFor = async (c, o) => (await brandOf?.(c, o))
    ?? defaultBrand((await briefOf(c, o)).business);
  const langsOf = async (c, o) => languagesOf(await briefOf(c, o));
  // every answer of the writer passes this: the order's languages only
  const gated = async (c, o, w) => gateCopy(w, await langsOf(c, o));
  const lay = designer && layoutStep({ designer, door, briefOf, brandFor });
  const tagged = makeTagged({ hashtags, agents, door, briefOf,
    catalogue });
  // the slides' own scenes, made from the cover's picture (4zb)
  const whoOf = async (c, o) => ({ order: o,
    business: (await briefOf(c, o)).business });
  const doorOf = (o, more) => peopleDoor ?? falDoor({ job: jobOf(o),
    dir: jobDir(jobsRoot, jobOf(o)), ...more });
  const sceneDoor = async (c, o, w, cover, keepIt, pin) => sceneSet({ w,
    cover, pin, who: await whoOf(c, o), keep: keepIt,
    doors: doorsOf(doorOf(o), jobDir(jobsRoot, jobOf(o))),
    edit: async (a) => doorOf(o, { blankScreens: a.blankScreens })
      .edit(a) });
  // the cover: who it shows is cast from written fields; a refusal for
  // age rewrites the scene and never stops the order
  const coverShot = async (c, o, w, words) => {
    const base = isFilm(w) ? null : personOf(w, await whoOf(c, o));
    const mend = mendOf(w, jobDir(jobsRoot, jobOf(o)));
    // a test's own picture maker asks no seat
    const doors = doorsOf(pictures === pictureOrStandIn ? doorOf(o) : {},
      jobDir(jobsRoot, jobOf(o)));
    return adultShot({ ...doors, scene: w.picture, people: !!base,
      shot: async (scene, people) => {
        const who = people && base ? await doors.cast(base, { scene,
          fields: w.design.people }) : null;
        const r = await pictures({ prompt: isFilm(w) ? scene
          : `${mend.words}${scenePrompt(scene, 0, who)}${words}`, scene,
        ...(who ? { character: who } : {}), refs: mend.refs,
        people: people && !!base, blankScreens: !!words,
        ratio: isFilm(w) ? '9:16' : '4:5', job: jobOf(o),
        planCheck: (full) => picturePromptFaults({ ...w, picture: scene },
          full),
        dir: jobDir(jobsRoot, jobOf(o)) });
        if (r.underAge) throw new AgeRefused(r.why);
        return r;
      } });
  };
  // the picture, then its layout: `pre` is a picture already in hand
  const { picture, pictured } = pictureSteps({ dir: (c, o) => dir(c, o),
    standIns, cover: lay && (async (c, o, w) => (coverIds(w.picture)
      ? drawCover(w.picture, screened(await brandFor(c, o)),
        (await langsOf(c, o))[0]) : undefined)),
    scenes: sceneDoor,
    monitors: monitorsOf({ brandFor, seeScreens, door }),
    chosen: (c, o, w) => lockedShot(w, jobDir(jobsRoot, jobOf(o))),
    own: async (c, o, w, keep, pin, see) => ownScenes({ w, keep, pin, see,
      who: await whoOf(c, o),
      doors: doorsOf(doorOf(o), jobDir(jobsRoot, jobOf(o))),
      doorFor: () => doorOf(o, { blankScreens: true }) }),
    make: (c, o, w, words = '') => coverShot(c, o, w, words),
    finish: async (c, o, id, w, r) => finishPost({ id, w, r,
      dir: dir(c, o), draw, brand: await brandFor(c, o), proof,
      business: (await briefOf(c, o)).business,
      languages: await langsOf(c, o), ...(lay ? { layout:
        (a) => withPiece(w, () => lay({ c, o, ...a })) } : {}) }) });
  const artOf = (c, o, id, p) => {
    const art = path.join(dir(c, o), `${id}-art.png`);
    return { bytes: fs.readFileSync(fs.existsSync(art) ? art
      : path.join(dir(c, o), `${id}.png`)), standIn: p.standIn };
  };
  // a changed design is laid again over the picture already made
  // (a new picture prompt is a new picture, never the old one renamed)
  const redesign = async (c, o, id, w, old, p) => {
    const repictured = lay && usesLayout(w) && w.picture !== old.picture;
    if (sameDesign(w, old) && !repictured) return p;
    const r = await picture(c, o, id, w, repictured ? undefined
      : artOf(c, o, id, p));
    return { ...p, files: r.files, design: designOf(w, r) };
  };
  // the judge sees the words as kept, drawn: a check that stopped after
  // new words were kept left old slides under them (22 December). A
  // design already made is drawn again free.
  const asWritten = async (c, o, w, p) => {
    if (!lay || !usesLayout(w)) return p;
    const r = await picture(c, o, p.id, w, artOf(c, o, p.id, p));
    return { ...p, files: r.files, design: designOf(w, r) };
  };
  const designOf = (w, r) => r.design
    ?? (w.designSkipped ? { skipped: w.designSkipped } : undefined);
  const arabic = arabicPass(arabicGate
    ?? liveArabicGate({ jobsRoot, jobOf }));
  // whatever rewrote it, no piece is kept with a claim nothing proves or a
  // thing the client refused (4zd)
  const held = async (c, o, id, w) => {
    const got = safe(w, await briefOf(c, o), { things: things(c, o),
      passed: refusedIdeas(c, o), langs: await langsOf(c, o) });
    if (got.way === 'as written') return;
    filed(c, o, { piece: id, way: got.way, faults: got.faults });
    const left = [...w.left ?? [], ...got.faults, `gone on: ${got.way}`];
    for (const k of Object.keys(w)) delete w[k];
    Object.assign(w, got.w, { left });
  };
  const keep = async (c, o, id, w) => {
    if (id !== 'winners') await held(c, o, id, w);
    // nothing is kept, so nothing is drawn, with ungated Arabic (4me),
    // or with any Arabic in an order that asked for none (4yz)
    if (id !== 'winners') {
      const stray = strayArabic(await gated(c, o, w), await langsOf(c, o));
      if (stray.length) throw new Error(`${id}: ${stray.join('; ')}`);
      await arabic(w, { dir: dir(c, o), id, c, o });
    }
    fs.mkdirSync(dir(c, o), { recursive: true });
    fs.writeFileSync(sidecar(c, o, id), JSON.stringify(w));
  };
  const asPiece = (id, w, r, film) => ({ id, kind: w.kind,
    platform: w.platform, day: w.day, caption: w.caption,
    form: formOfWritten(w),
    ...(w.hashtags ? { hashtags: w.hashtags } : {}),
    files: film ? filesOf(id, film) : r.files ?? filesOf(id),
    standIn: r.standIn,
    ...(designOf(w, r) ? { design: designOf(w, r) } : {}),
    ...(film ? { film } : {}),
    ...(w.left?.length ? { left: w.left } : {}) });
  // a post's design is vetted before any picture is paid for: faults go
  // back to the writer twice, then the post stays a plain picture
  const look = (c, o, w, files) => door('social-stranger',
    'creative-director', c, o, () => withPiece(w,
      () => stranger({ w, files })));
  const coldLook = async (c, o, w) => (stranger && lay
    && DESIGNED.has(w.kind) ? strangerFaults(await look(c, o, w)) : []);
  // every script is read, a reel's and a story's too, and a reading
  // once given is not paid for again
  const reading = async (c, o, w, b) => {
    const { left: _l, buyer: _b, ...piece } = w;
    const told = { w: piece, positioning: b.positioning,
      refused: refusedIdeas(c, o), facts: b.facts?.proof };
    let lost;
    const a = await resume(c, o, 'read', told, async () => {
      const got = await door('social-buyer', 'creative-director', c, o,
        () => withPiece(w, () => buyer(told)));
      if (got?.unread !== undefined) throw (lost = got);
      return got;
    }).catch((e) => { if (e !== lost) throw e; return lost; });
    filed(c, o, { read: w.design?.copy ?? w.caption, answer: a });
    return a;
  };
  const buyerLook = async (c, o, w, b) => (buyer && b.positioning
    ? reading(c, o, w, b) : null);
  // what a stranger said of the made cover, for the seat to weigh
  const seenBy = async (c, o, w, pics) => {
    const b = await briefOf(c, o);
    const read = buyer && b.positioning
      ? { ...w, buyer: await reading(c, o, w, b) } : w;
    return stranger && lay && DESIGNED.has(w.kind) && pics[0]
      ? { ...read, stranger: await look(c, o, w, pics.slice(0, 1)) } : read;
  };
  const designed = async (c, o, w0, asked, id = 'p1', idea = '',
    locked = false) => {
    const had = fs.existsSync(sidecar(c, o, id))
      ? written(c, o, id).design : undefined;
    const own = (x) => lay ? leftToDesigner(x, had) : x;
    const b = await briefOf(c, o);
    const langs = languagesOf(b);
    const { left: _l, ...first } = w0;
    let cur = own(first.design ? { ...first,
      design: normaliseDesign(first.design, langs) } : first);
    const tried = [];
    let noes = 0;
    for (let tries = 0; ; tries++) {
      const why = [...strayArabic(cur, langs), ...!DESIGNED.has(cur.kind)
        ? (cur.design ? ['only a post or a carousel carries `design`'] : [])
        : lay ? await layoutReasons(cur, langs,
          (await brandFor(c, o)).screens, (await brandFor(c, o)).desktop)
          : await designReasons(cur, { proof, brand: await brandFor(c, o),
            business: b.business, trial, languages: langs })];
      const set = await setOfPiece(c, o, id, asked);
      why.push(...standInFaults(cur, b), ...listFaults(cur));
      if (b.positioning) why.push(...refusedFaults(set.things, cur,
        set.passed));
      why.push(...claimFaults(cur, b.positioning, b));
      if (stranger || buyer) why.push(...ideaFaults(cur.campaign,
        b.positioning, set), ...tourFaults(cur));
      let anew = '';
      let cold = [];
      let read = null;
      // a repair mends the piece, it does not swap the chosen idea
      const keep0 = idea;
      if (!why.length) {
        // the words are sound: would a stranger understand and stop,
        // and would the buyer see themselves and want it?
        read = await buyerLook(c, o, cur, b);
        cold = [...await coldLook(c, o, cur), ...buyerFaults(read)];
        if (!cold.length) return cur;
        if (buyerNo(read)) noes++;
      }
      tried.push({ w: cur, why, cold });
      // an unreadable buyer is no reason to write again
      if (tries === VERSIONS - 1
        || (read?.unread !== undefined && cold.length === 1)) {
        const best = bestLeft(tried, b, { laid: Boolean(lay), langs, locked,
          things: set.things, passed: set.passed });
        filed(c, o, { piece: id, left: best.left });
        return best;
      }
      // an idea that missed, or two noes, goes back to the ideas
      if (!locked && (backToIdeas(read) || noes >= 2)) {
        anew = await chooseIdea(c, o, { id, request: asked,
          kind: cur.kind, passed: cur.campaign?.idea });
        if (anew) idea = anew;
      }
      const all = [...why, ...cold];
      const to = anew ? `That idea is over (${all.join('; ')}). ${anew}`
        : [...all.map((x) => `design: ${x}`), ...(keep0 ? ['Keep this '
          + `idea, its scene and its cover line: ${keep0}`] : [])];
      const was = cur;
      cur = await resume(c, o, 'mend', { cur, to, tries }, async () => gated(c,
        o, await door('social-repair', 'copywriter', c, o, async () => (anew
          ? agents.revise(b, was, to, catalogue)
          : agents.repair(b, was, to, catalogue)))));
      if (cur.design) cur = own({ ...cur,
        design: normaliseDesign(cur.design, langs) });
    }
  };
  // a motion the studio would refuse goes back to the writer with the
  // reasons (twice at most), before any picture or render is made
  const vetted = async (c, o, w) => {
    let cur = w;
    for (let tries = 0; ; tries++) {
      // a reel or story that carries `adScript` is checked on the script
      // rules (W-AD-SCRIPTS) with the motion's; one that names a `shape`
      // MUST carry it; both go back together
      const why = [...(await motionReasons(cur, motion,
        await clientFiles(c, o))).map((x) => `motion: ${x}`),
        ...filmLanguageFaults(cur, await langsOf(c, o))
          .map((x) => `motion: ${x}`),
        ...strayArabic(cur, await langsOf(c, o)),
        ...requiredScriptReasons(cur.shape, cur.adScript).map((x) =>
          `script: ${x}`)];
      if (!why.length) return cur;
      if (tries === 2) throw new Error(`the ${cur.kind} for ${cur.day} `
        + `cannot be made as a video: ${why.join('; ')}`);
      cur = await gated(c, o, await door('social-repair', 'copywriter',
        c, o, async () => agents.repair(await briefOf(c, o), cur, why,
          await catFor(c, o))));
    }
  };
  const platePng = (c, o, id) => fs.readFileSync(path.join(dir(c, o),
    `${id}.png`));
  // a `film` ask is made by the generated film (soc-film): its doors
  // are the real ones unless `genPorts(c, o, dir)` gives a test's own
  const gen = (c, o) => async (a) => makeGenFilm({ ...a, d: genPorts
    ? await genPorts(c, o, a.dir) : await realPorts(c, o, a.dir) });
  const realPorts = async (c, o, d) => (await import(
    './social-genfilm-ports.mjs')).genFilmPorts({ job: jobOf(o), jobsRoot,
    dir: d, via: 'loop',
    brief: { ...await briefOf(c, o), order: o } });
  const filmOf = async (c, o, id, w, plate) => makeFilm({ w, id,
    mp: motion, plate: plate ?? platePng(c, o, id), dir: dir(c, o),
    gen: gen(c, o), files: await clientFiles(c, o) });
  // a render the studio refuses (a contrast the page cannot show) goes
  // back to the writer with the refusal in words, twice at most, like a
  // motion refused before the render: the writer changes the colours
  const madeFilm = async (c, o, id, w0, plate) => {
    let w = w0;
    for (let tries = 0; ; tries++) {
      const film = await filmOf(c, o, id, w, plate);
      if (!film?.error || tries === 2) return { w, film };
      w = await vetted(c, o, await gated(c, o, await door('social-repair',
        'copywriter', c, o, async () => agents.repair(await briefOf(c, o),
          w, [`motion: the studio refused the render: ${film.error}`],
          await catFor(c, o)))));
      await keep(c, o, id, w);
    }
  };
  const { fresh, samePicture } = mem.guards({ agents, door, briefOf,
    catalogue });
  // a written piece that breaks a standing wish goes back to the writer
  // twice, then the order stops: the client never sees it (4zh)
  const wished = async (c, o, w0) => {
    let cur = w0;
    for (let tries = 0; wishFaults; tries++) {
      const why = await wishFaults(c, o, cur);
      if (!why.length) return cur;
      if (tries === 2) throw new Error(`the ${cur.kind} for ${cur.day} `
        + `breaks a standing wish: ${why.join('; ')}`);
      cur = await gated(c, o, await door('social-repair', 'copywriter',
        c, o, async () => agents.repair(await briefOf(c, o), cur, why,
          await catFor(c, o))));
    }
    return cur;
  };
  // the month written and vetted, before anything is made
  const resume = resumer(jobsRoot, jobOf);
  const { sortOf, things } = commentSorter({ sorter: sorter && ((c, o, ...a) =>
    door('comment-read', 'account-manager', c, o, () => sorter(c, o, ...a))),
  dir, briefOf, resume });
  const saidBefore = (c, o, id) => fs.existsSync(sidecar(c, o, id))
    ? written(c, o, id) : undefined;
  // the campaigns of the order's pieces, for what was refused or taken
  const campaigns = (c, o) => (fs.existsSync(dir(c, o))
    ? fs.readdirSync(dir(c, o)).filter((f) => /^p\d+\.json$/.test(f)) : [])
    .map((f) => ({ id: f.slice(0, -5),
      ...written(c, o, f.slice(0, -5)).campaign }));
  const refusedIdeas = (c, o) => refusedOf(campaigns(c, o));
  const setOfPiece = async (c, o, id, asked, more = {}) => ({
    opening: id === 'p1',
    used: [...more.used ?? [], ...campaigns(c, o)
      .filter((x) => Number(x.id.slice(1)) < Number(id?.slice(1)))
      .map((x) => x.difference)].filter(Boolean),
    asked, wanted: more.wanted, things: things(c, o),
    passed: refusedIdeas(c, o) });
  const chooseIdea = async (c, o, asked) => {
    const b = await briefOf(c, o);
    if (!ideas || !b.positioning) return '';
    const { id = 'p1', used, wanted, fresh: anew, onIdea, ...more } = asked;
    const passed = [more.passed, ...refusedIdeas(c, o)].filter(Boolean)
      .join(' | ');
    const set = await setOfPiece(c, o, id, more.request, { used, wanted });
    const input = { brief: b, ...set, ...more, passed };
    const make = async () => {
      let idea;
      const line = await withPiece(kindsOf(more.kind ?? ''),
        () => ideas({ ...input, onChoice: (x) => {
          idea = { line: x.idea?.line, difference: x.idea?.difference };
          filed(c, o, x);
        }, door: (step, role, fn) => door(step, role, c, o, fn) }));
      return { line, idea };
    };
    // words asked anew are never the filed ones
    const got = anew ? await make()
      : await resume(c, o, `idea-${id}`, input, make);
    if (got.idea?.line) onIdea?.(got.idea);
    return got.line;
  };
  const writeMonth = monthWriter({ saidBefore, performanceOf, metric, keep,
    mem, door, chooseIdea, sortOf, resume,
    agents, briefOf, platform, catFor, tagged, designed, vetted, fresh,
    wished,
    jobOf, jobsRoot, peopleDoor });
  // the piece being made, named for the owner's one-use lifts (4yv)
  const forPiece = (o, id, fn) => inPiece({ order: o, piece: id,
    runsDir: path.join(jobDir(jobsRoot, jobOf(o)), 'lifts') },
  () => withActions({ pieceId: id }, fn));
  // a written piece made whole: kept, pictured, filmed
  const whole = async (c, o, w, id, person, take = picture) => {
    await keep(c, o, id, w);
    const r = await take(c, o, id, w, person);
    await samePicture(c, o, id);
    const m = await madeFilm(c, o, id, w, r.bytes);
    return asPiece(id, m.w, r, m.film);
  };
  const script = scriptSeams({ writeMonth, picture, pictured, madeFilm,
    keep, forPiece,
    written, asPiece, door, agents, briefOf, catalogue, motion,
    samePicture });
  // one at a time, a video is its script until that is approved (4xa)
  const next = (c, o, w, id, person) => isFilm(w)
    ? scriptPiece(c, o, id, w, keep)
    : whole(c, o, w, id, person, pictured);
  const rewritten = async (c, o, p, request, again = false) => {
    const old = written(c, o, p.id);
    // the client's own words are sorted first (4zd)
    const sort = await sortOf(c, o, p.request || request, old);
    const b = await briefOf(c, o);
    const set = await setOfPiece(c, o, p.id, request,
      { wanted: sort.standOn });
    // an answer already written for this request, by a run that stopped
    // before it was drawn, is taken up where it stood (never a film: its
    // new script is the client's to approve first); one kept with its
    // faults marked is not paid for again
    const resumed = !again && DESIGNED.has(old.kind)
      && old.answers === roundOf({ ...p, request })
      && (Boolean(old.left) || (!positioningFaults(old.campaign,
        b.positioning, set).length
        && !refusedFaults(set.things, old, set.passed).length));
    if (resumed) {
      return { old, w: leftToDesigner(old, old.design), resumed };
    }
    const other = sort.standOn && sort.standOn !== old.campaign?.difference;
    const anew = sort.newIdea || Boolean(other) || !old.campaign?.idea;
    // new ideas are chosen only when the client turned this one down, or
    // asked for another strength
    const chosen = anew ? await chooseIdea(c, o, { id: p.id, request,
      kind: old.kind, wanted: sort.standOn, fresh: again,
      passed: sort.newIdea && old.answers !== roundOf({ ...p,
        request: p.request }) ? old.campaign?.idea : undefined }) : '';
    const line = anew ? chosen : keepLine(old.campaign, request);
    const asked = { ...old, caption: p.caption };
    const to = line ? `${request}\n${line}` : request;
    const make = async () => gated(c, o, await door('social-revise',
      'copywriter', c, o, async () => agents.revise(b, asked, to,
        catalogue)));
    let w = await (again ? make() : resume(c, o, 'change', { asked, to,
      round: roundOf({ ...p, request }) }, make));
    w = await tagged(c, o, await designed(c, o, await vetted(c, o, w),
      request, p.id, line, !anew));
    if (!anew) w = keptIdea(w, old);
    else passOver(w, old, request, sort.newIdea && !again
      && old.answers !== roundOf({ ...p, request }));
    return { old, w, resumed };
  };
  const reviewed = async (c, o, p, review, cover, only = []) => {
    const old = written(c, o, p.id);
    const b = await briefOf(c, o);
    // the line is accepted; what is seen follows the review, not the old
    // scene, and every repair is told it again
    const idea = `the cover line, word for word: ${
      JSON.stringify(cover || (old.design?.copy?.en?.headline ?? ''))}. `
      + `The lead's `
      + `review rules what is seen and said: ${review}`;
    const ask = `The idea is accepted, with ${idea}\nWrite the campaign, `
      + 'the pictures and the words anew to it.';
    const w = await tagged(c, o, await designed(c, o, await vetted(c, o,
      await gated(c, o, await door('social-revise', 'copywriter', c, o,
        async () => agents.revise(b, { ...old, caption: p.caption }, ask,
          catalogue)))), p.request, p.id, idea, true));
    // the accepted cover line stands word for word
    const line = cover || old.design?.copy?.en?.headline;
    if (line && w.design?.copy?.en) w.design.copy.en.headline = line;
    return { w: only.length ? mended(old, w, only) : w };
  };
  // every seam runs as this order's job: a paid call anywhere inside
  // names the job's folder, service and order without being told
  const asJob = (seams) => Object.fromEntries(Object.entries(seams)
    .map(([k, f]) => [k, (c, o, ...a) => withUsage({ job: jobOf(o),
      order: o, service: 'social-content', root: jobsRoot, spend },
    () => f(c, o, ...a))]));
  return asJob(ofItsPiece({
    ...script,
    ...nextSeam(writeMonth, next, forPiece),
    // the order form's door for a client's own file (pu-file-door)
    attachFile: (c, o, file) => attachFile(base, c, o, file),
    async makeSet(c, o, n, at, firstDay, mix) {
      try {
        const { made, people, win } = await writeMonth(c, o, n, at,
          firstDay, mix);
        // every piece of the month is made at once, up to the limit
        const pieces = await inParallel(made, PARALLEL, async (w, i) =>
          whole(c, o, w, `p${i + 1}`, people[i]));
        return { ok: true, pieces, ...(win ? { winners: win } : {}) };
      } catch (e) { return { ok: false, message: String(e.message) }; }
    },
    async senior(c, o, p) {
      const b = await briefOf(c, o);
      let cur = { ...written(c, o, p.id), caption: p.caption };
      let now = await asWritten(c, o, cur, p);
      let film = p.film;
      let reasons = [];
      let sheet;
      // judged again as drawn: a wish may be newer than the piece
      const broken = await wishFaults?.(c, o, cur) ?? [];
      if (broken.length) return { ok: false, reasons: broken };
      const notes = await watchFor?.() ?? [];
      const seatBrief = notes.length ? { ...b, watchFor: notes } : b;
      const ask = async (i) => {
        if (i.kind === 'consult') return { stance: 'approve',
          reasons: [] };
        // the seat sees the post's picture; a film it judges from its
        // written description (made once, reused) and the figures code
        // measured, never frames (fix-seat-film, LEDGER 4or)
        const facts = await seatFacts(dir(c, o), film, (file) => describe(
          file, { usage: { job: jobOf(o), step: 'social-describe',
            role: MOTION_ROLE, order: o, service: 'social-content',
            root: jobsRoot } }), cur);
        sheet = fileSheet(dir(c, o), p.id, facts) ?? sheet;
        // a shot of the plan the film does not show returns the piece
        const bad = [...missingReasons(facts), ...await pictureReasons({
          describePicture, w: cur, file: path.join(dir(c, o),
            `${p.id}.png`), film })];
        if (bad.length) return { verdict: 'return', reasons: (reasons = bad) };
        const pics = piecePictures(dir(c, o), now).flatMap((picture) =>
          asImages(socialLook({ picture })));
        const read = await seenBy(c, o, cur, pics);
        const a = await door('social-seat', i.seat, c, o,
          () => agents.seat(seatBrief, read, i.seat, facts, pics));
        if (!a.ok) reasons = a.reasons;
        return a.ok ? { verdict: 'approve', reasons: ['read and passed'] }
          : { verdict: 'return', reasons: a.reasons };
      };
      // a returned post goes back to the writer before the seat reads it
      // again: the matrix's own rework step, not the same text twice
      const rework = async (_artifact, why) => {
        const w = await door('social-repair', 'copywriter', c, o,
          () => agents.repair(b, cur, why, catalogue));
        const was = cur;
        try { cur = await gated(c, o, w); } catch (e) {
          reasons = [String(e.message)];
          return;
        }
        const bad = [...await motionReasons(cur, motion),
          ...filmLanguageFaults(cur, await langsOf(c, o)),
          ...strayArabic(cur, await langsOf(c, o)),
          ...(sameScript(was, cur) ? [] : [SCRIPT_KEPT])];
        if (bad.length) { cur = was; reasons = bad; return; }
        cur = await designed(c, o, cur, p.request, p.id, '', true);
        // a stop from here on is taken up with this text (see `revise`)
        if (p.request && DESIGNED.has(cur.kind)) cur.answers = roundOf(p);
        // what the judge said reaches the designer, not only the writer
        if (lay && usesLayout(cur)) cur.design = { ...cur.design,
          notes: designerNotes(why, p.request) };
        if (dropsSlides(was, cur)) {
          reasons = [bareCarousel(cur)];
          cur = was;
          return;
        }
        await keep(c, o, p.id, cur);
        now = await redesign(c, o, p.id, cur, was, now);
        if (isFilm(cur) && !sameMotion(cur, was)) {
          // a render the studio refuses goes back to the writer, as in
          // the first make (madeFilm), not onto the piece as an error
          const m = await madeFilm(c, o, p.id, cur);
          cur = m.w;
          film = m.film;
        }
      };
      const r = await approve({ artifact: 'copy-deliverable', matrix,
        agents: names, ask, rework });
      // a piece whose calls opened no guide is not shown (4zt): it goes
      // back to be made again through the flow
      const bare = receiptFaults({ dir: jobDir(jobsRoot, jobOf(o)),
        keepIn: dir(c, o), piece: p.id });
      if (bare.length) return { ok: false, reasons: bare };
      return r.status === 'signed-off' ? { ok: true, piece: { ...now,
        caption: cur.caption, ...(cur.left ? { left: cur.left } : {}),
          files: film ? filesOf(p.id, film)
          : now.files, ...(film ? { film: sheet ? { ...film,
          planSheet: sheet } : film } : {}) } }
        : { ok: false, reasons };
    },
    async repair(c, o, p, reasons) {
      const old = written(c, o, p.id);
      const w = await tagged(c, o, await designed(c, o, await vetted(c, o,
        await gated(c, o, await door('social-repair', 'copywriter', c, o,
          async () => agents.repair(await briefOf(c, o),
            { ...old, caption: p.caption }, reasons, catalogue)))),
        undefined, p.id, '', true));
      if (!sameScript(old, w)) throw new Error(`${p.id}: ${SCRIPT_KEPT}`);
      if (dropsSlides(old, w)) throw new Error(bareCarousel(w));
      // why it came back reaches the designer too
      if (lay && usesLayout(w)) w.design = { ...w.design,
        notes: designerNotes(reasons, p.request) };
      await keep(c, o, p.id, w);
      // a render the studio refuses goes back to the writer (madeFilm)
      const made = isFilm(w) && !sameMotion(w, old)
        ? await madeFilm(c, o, p.id, w) : { w, film: p.film };
      const { film } = made;
      const now = await redesign(c, o, p.id, made.w, old, p);
      return { ...now, caption: made.w.caption, files: film
        ? filesOf(p.id, film) : now.files, ...(film ? { film } : {}),
        left: made.w.left };
    },
    // the words of a change and nothing else: no picture is paid for, and
    // the change takes them up as they stand (4zd)
    // the pictures are directed anew and every word stays (4zd)
    async say(c, o, p, change) {
      const next = reworded(written(c, o, p.id), change);
      await keep(c, o, p.id, { ...next, answers: roundOf(p) });
      return next;
    },
    async lock(c, o, p, take) {
      const w = written(c, o, p.id);
      const base = personOf(w, await whoOf(c, o));
      // the person in the take is cast by the written fields, as ever
      const who = base && await doorsOf(doorOf(o), jobDir(jobsRoot,
        jobOf(o))).cast(base, { scene: w.picture,
        fields: w.design.people });
      const next = await lockStep({ w, take, character: who,
        dir: jobDir(jobsRoot, jobOf(o)), model: lockSeat?.model,
        ask: (a) => door('social-lock', 'creative-director', c, o,
          () => lockSeat.ask(a)) });
      await keep(c, o, p.id, { ...next, answers: roundOf(p) });
      return next;
    },
    async direct(c, o, p, review, base) {
      const w = await directStep({ w: written(c, o, p.id), review, door,
        brief: await briefOf(c, o), brand: await brandFor(c, o), base,
        ...(directAsk ? { ask: directAsk } : {}), c, o, id: p.id });
      w.answers = roundOf(p);
      await keep(c, o, p.id, w);
      return w;
    },
    // what the buyer says of the words as they are kept now
    async read(c, o, p) {
      return buyerLook(c, o, written(c, o, p.id), await briefOf(c, o));
    },
    async draft(c, o, p, review = '', fresh = false, cover = '',
      only = []) {
      // asked again, the words are written anew; a review mends the kept
      // ones, its idea and cover line accepted (4zd)
      const { w } = review && !fresh ? await reviewed(c, o, p,
        review, cover, only)
        : await rewritten(c, o, p, review
          ? `${p.request}\nThe lead's review: ${review}` : p.request, true);
      if (DESIGNED.has(w.kind)) w.answers = roundOf(p);
      await keep(c, o, p.id, w);
      return w;
    },
    async revise(c, o, p, request) {
      const { old, w, resumed } = await rewritten(c, o, p, request);
      // what was asked reaches the designer, not only the writer
      if (lay && !resumed && DESIGNED.has(w.kind) && w.design) w.design = {
        ...w.design, notes: designerNotes([], request) };
      if (DESIGNED.has(w.kind)) w.answers = roundOf({ ...p, request });
      await keep(c, o, p.id, w);
      // new words or scenes: the client approves them before any render
      if (isFilm(w) && scriptOf(w).en !== scriptOf(old).en) {
        return { ...p, caption: w.caption, rescript: scriptOf(w) };
      }
      const fresh = resumed || w.picture !== old.picture;
      if (dropsSlides(old, w)) throw new Error(bareCarousel(w));
      const again = fresh ? await pictured(c, o, p.id, w)
        : { standIn: p.standIn, ...(sameDesign(w, old) ? { files:
          p.files, design: p.design } : await (async () => {
          const q = await redesign(c, o, p.id, w, old, p);
          return { files: q.files, design: q.design };
        })()) };
      const remake = isFilm(w) && (again.bytes || !sameMotion(w, old));
      const made = remake ? await madeFilm(c, o, p.id, w, again.bytes)
        : { w, film: isFilm(w) ? p.film : undefined };
      return { ...asPiece(p.id, made.w, again, made.film), day: p.day };
    },
    // the same piece drawn again after our renderer was mended: its words,
    // pictures and design are the kept ones, so nothing is bought
    async redraw(c, o, p) {
      const w = written(c, o, p.id);
      if (!usesLayout(w)) throw new Error(`${p.id} has no kept design`);
      return { files: (await pictured(c, o, p.id, w)).files };
    },
    async deliver(c, o, pieces) {
      const [main, second] = await langsOf(c, o);
      const lost = pieces.flatMap((p) => lostCaptions(p.caption,
        second ? [main, second] : [main]).map((l) =>
        `${p.id} has no ${namesOf([l])} caption`));
      if (lost.length) return { ok: false, message: lost.join('; ') };
      const z = contentZip({ paid: afterPayment, pieces: pieces.map((p) => ({
        date: p.day, platform: p.platform, caption: p.caption[main],
        ...(second ? { captionAr: p.caption[second] } : {}),
        arabic: p.caption.ar !== undefined,
        files: p.files.map((f) => ({ name: f,
          bytes: fs.readFileSync(path.join(dir(c, o), f)),
          standIn: p.standIn })) })) });
      if (!z.ok) return { ok: false, message: z.reason };
      await mem.delivered(c, o, pieces);
      return { ok: true, ref: keepZip(c, z.zip), sha256: createHash(
        'sha256').update(z.zip).digest('hex'), bytes: z.zip.length };
    },
  }, forPiece));
}
