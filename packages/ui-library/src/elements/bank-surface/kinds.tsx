import type { Kind } from "../bank/make";
import { BX } from "../bank/words";

const w = (l: "en" | "ar") => BX[l]!;

/** A card with a title, one line and one link. */
export const CARD: Kind = {
  family: "card-looks",
  props: ["eyebrow*|string|the small line above",
    "title*|string|the card's heading", "text*|string|one sentence",
    "link*|string|the action, named", "href*|string|where it goes"],
  tune: ["eyebrow", "link"],
  keyboard: ["Tab reaches the link", "Enter follows it"],
  motion: "the card responds on hover and focus; still when motion is "
    + "reduced",
  render: (cls, l) => (
    <article className={`mfb-cd ${cls}`}>
      <p className="mfb-cd-eyebrow">{w(l).eyebrow}</p>
      <h3>{w(l).title}</h3>
      <p>{w(l).text}</p>
      <a href="#work"><span>{w(l).link}</span><i aria-hidden="true" /></a>
    </article>),
};

/** A calm surface for a line of text. */
export const SURFACE: Kind = {
  family: "surfaces",
  props: ["children*|node|what sits on the surface",
    "tone|string|how strong the pattern is"],
  tune: ["tone"],
  keyboard: ["Not interactive"],
  motion: "none, or a slow drift that stops when motion is reduced",
  render: (cls, l) => (
    <div className={`mfb-sf ${cls}`}><p>{w(l).surface}</p></div>),
};

/** A short label. */
export const BADGE: Kind = {
  family: "badges",
  props: ["text*|string|the label, in plain words"],
  tune: ["text"],
  keyboard: ["Not interactive"],
  motion: "none",
  render: (cls, l) => <span className={`mfb-bd ${cls}`}>{w(l).badge}</span>,
};

/** A rule between two parts of a page. */
export const DIVIDER: Kind = {
  family: "dividers",
  props: ["label|string|words set into the rule, if any"],
  tune: ["label"],
  keyboard: ["Not interactive"],
  motion: "none",
  render: (cls, l) => (
    <div role="separator" className={`mfb-dv ${cls}`}>
      <span>{w(l).or}</span>
    </div>),
};

/** A large figure with its label. */
export const STAT: Kind = {
  family: "figures",
  props: ["value*|string|the figure", "label*|string|what it counts"],
  tune: ["value", "label"],
  keyboard: ["Not interactive"],
  motion: "none",
  render: (cls, l) => (
    <p className={`mfb-st ${cls}`}><b>{w(l).num}</b>
      <span>{w(l).stat}</span></p>),
};

/** A client's words and who said them. */
export const QUOTE: Kind = {
  family: "quotes",
  props: ["quote*|string|their words", "who*|string|who said them"],
  tune: ["quote", "who"],
  keyboard: ["Not interactive"],
  motion: "none",
  render: (cls, l) => (
    <figure className={`mfb-qt ${cls}`}>
      <blockquote><p>{w(l).quote}</p></blockquote>
      <figcaption>{w(l).who}</figcaption>
    </figure>),
};

/** A note set apart from the page. */
export const CALLOUT: Kind = {
  family: "callouts",
  props: ["title*|string|the note's name", "text*|string|the note"],
  tune: ["title"],
  keyboard: ["Not interactive"],
  motion: "none",
  render: (cls, l) => (
    <aside role="note" className={`mfb-co ${cls}`}>
      <b>{w(l).note}</b><p>{w(l).noteText}</p>
    </aside>),
};

/** A short list with a drawn marker. */
export const LIST: Kind = {
  family: "lists",
  props: ["items*|list|the lines"],
  tune: ["items"],
  keyboard: ["Not interactive"],
  motion: "none",
  render: (cls, l) => (
    <ul className={`mfb-ls ${cls}`}>
      {["i1", "i2", "i3", "i4"].map((k) => <li key={k}>{w(l)[k]}</li>)}
    </ul>),
};

/** Where the reader is. */
export const CRUMBS: Kind = {
  family: "breadcrumbs",
  props: ["label*|string|names the navigation",
    "items*|list|label and href of each step"],
  tune: ["items"],
  keyboard: ["Tab moves link to link", "Enter follows a link"],
  motion: "the link changes on hover and focus",
  render: (cls, l) => (
    <nav aria-label={w(l).crumbs} className={`mfb-bc ${cls}`}>
      <ol>
        <li><a href="#home">{w(l).home}</a></li>
        <li><a href="#work">{w(l).work}</a></li>
        <li><a href="#page" aria-current="page">{w(l).page}</a></li>
      </ol>
    </nav>),
};

/** People as initials, since no photograph is assumed. */
export const AVATARS: Kind = {
  family: "people",
  props: ["names*|list|the people, as initials"],
  tune: ["names"],
  keyboard: ["Not interactive"],
  motion: "none",
  render: (cls, l) => (
    <p className={`mfb-av ${cls}`}>
      {["ab", "cd", "ef"].map((k) => <span key={k}>{w(l)[k]}</span>)}
    </p>),
};

/** Steps over time, down the page. */
export const TIMELINE: Kind = {
  family: "timelines",
  props: ["steps*|list|the date and the words of each"],
  tune: ["steps"],
  keyboard: ["Not interactive"],
  motion: "none",
  render: (cls, l) => (
    <ol className={`mfb-tl ${cls}`}>
      {[["y1", "t1"], ["y2", "t2"], ["y3", "t3"]].map(([y, t]) => (
        <li key={y}><b>{w(l)[y!]}</b><span>{w(l)[t!]}</span></li>))}
    </ol>),
};
