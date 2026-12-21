import type { ReactNode } from "react";
import type { MarketingLang } from "../../theme";
import type { KitSpec } from "../kit";
import { K } from "../kit-words";
import { ElStackAccordion } from "./accordion";
import { ElSpotlight, ElTicket } from "./cards";
import { ElFade } from "./carousel";
import { ElMosaic, ElPanels } from "./galleries";
import { ElDock, ElRail } from "./nav";

const w = (l: MarketingLang) => K[l] as Record<string, string>;
const wrap = (c: ReactNode) => <div style={{ padding: "1.5rem" }}>{c}</div>;
const sections = (l: MarketingLang) => [{ id: "s1", label: w(l).brief! },
  { id: "s2", label: w(l).direction! }, { id: "s3", label: w(l).build! },
  { id: "s4", label: w(l).launch! }];

export const LAYOUT_ELEMENTS: KitSpec[] = [
  { id: "dock-nav", name: "Dock navigation", family: "navigation",
    mood: ["bold", "playful"],
    summary: "A floating pill of links with a lit segment that slides.",
    props: ["label*|string|names the navigation",
      "items*|list|id and label of each link",
      "defaultId*|string|the current link"],
    tune: ["items", "defaultId"], keyboard: ["Tab moves link to link",
      "Enter follows a link"], motion: "the lit segment slides; still "
      + "when motion is reduced",
    sample: (l) => wrap(<ElDock label={w(l).navLabel!} defaultId="work"
      items={[{ id: "home", label: w(l).home! },
        { id: "work", label: w(l).work! },
        { id: "studio", label: w(l).studio! },
        { id: "contact", label: w(l).contact! }]} />) },
  { id: "section-rail", name: "Section rail", family: "navigation",
    mood: ["editorial", "quiet"],
    summary: "A numbered list of the page's sections with a marker.",
    props: ["label*|string|names the navigation",
      "items*|list|id and label of each section",
      "defaultId*|string|the section being read"],
    tune: ["items", "defaultId"], keyboard: ["Tab moves link to link"],
    motion: "the link eases 2 px on hover",
    sample: (l) => wrap(<ElRail label={w(l).rail!} items={sections(l)}
      defaultId="s2" />) },
  { id: "spotlight-card", name: "Spotlight card", family: "cards",
    mood: ["calm", "precise"],
    summary: "A card whose edge catches light where the pointer is.",
    props: ["eyebrow*|string|the small line above",
      "title*|string|the card's heading", "text*|string|one sentence",
      "link*|string|the action, named", "href*|string|where it goes"],
    tune: ["eyebrow", "link"], keyboard: ["Tab reaches the link"],
    motion: "light follows the pointer; the card lifts 2 px",
    sample: (l) => wrap(<ElSpotlight eyebrow={w(l).eyebrow!}
      title={w(l).cardTitle!} text={w(l).cardText!} link={w(l).cardLink!}
      href="#work" />) },
  { id: "ticket-card", name: "Ticket card", family: "cards",
    mood: ["editorial", "playful"],
    summary: "An event card: the date in a block, the details beside it.",
    props: ["day*|string|day of the month", "month*|string|month name",
      "title*|string|the event", "place*|string|where",
      "cta*|string|the action, named", "href*|string|where it goes"],
    tune: ["day", "month"], keyboard: ["Tab reaches the link"],
    motion: "none",
    sample: (l) => wrap(<ElTicket day={w(l).day!} month={w(l).month!}
      title={w(l).event!} place={w(l).place!} cta={w(l).reserve!}
      href="#seat" />) },
  { id: "expand-panels", name: "Expanding panels", family: "galleries",
    mood: ["bold", "editorial"],
    summary: "Panels in a row; the chosen one opens wide with a caption.",
    props: ["label*|string|names the group",
      "panels*|list|id, title and caption of each",
      "defaultId*|string|the open panel"],
    tune: ["panels", "defaultId"], keyboard: ["Tab moves panel to panel",
      "Enter or Space opens one"],
    motion: "the open panel grows; still when motion is reduced",
    sample: (l) => wrap(<ElPanels label={w(l).recent!} defaultId="a"
      panels={[{ id: "a", title: w(l).p1!, sub: w(l).p1s! },
        { id: "b", title: w(l).p2!, sub: w(l).p2s! },
        { id: "c", title: w(l).p3!, sub: w(l).p3s! },
        { id: "d", title: w(l).p4!, sub: w(l).p4s! }]} />) },
  { id: "tile-mosaic", name: "Tile mosaic", family: "galleries",
    mood: ["editorial", "calm"],
    summary: "An uneven grid of captioned tiles: one wide, one tall.",
    props: ["label*|string|names the group",
      "tiles*|list|a caption for each of five tiles"],
    tune: ["tiles"], keyboard: ["None"], motion: "a tile lifts 2 px on hover",
    sample: (l) => wrap(<ElMosaic label={w(l).moments!}
      tiles={[w(l).m1!, w(l).m2!, w(l).m3!, w(l).m4!, w(l).m5!]} />) },
  { id: "fade-carousel", name: "Fade carousel", family: "carousels",
    mood: ["calm", "quiet"],
    summary: "One slide at a time, in one place, with arrows and dots.",
    props: ["label*|string|names the carousel",
      "slides*|list|a quote and who said it",
      "words*|object|previous, next, go to and of"],
    tune: ["slides"], keyboard: ["Tab reaches each button",
      "Enter or Space moves the slide"],
    motion: "slides fade and rise 6 px; still when motion is reduced",
    sample: (l) => wrap(<ElFade label={w(l).words!}
      words={{ prev: w(l).prev!, next: w(l).next!, goTo: w(l).goTo!,
        of: w(l).of! }}
      slides={[{ quote: w(l).q1!, who: w(l).w1! },
        { quote: w(l).q2!, who: w(l).w2! },
        { quote: w(l).q3!, who: w(l).w3! }]} />) },
  { id: "stack-accordion", name: "Stack accordion", family: "accordions",
    mood: ["quiet", "precise"],
    summary: "Questions that open one at a time; the answer grows in.",
    props: ["rows*|list|a question and its answer",
      "openFirst|boolean|start with the first open"],
    tune: ["rows", "openFirst"], keyboard: ["Tab reaches each question",
      "Enter or Space opens or closes"],
    motion: "the answer grows from nothing; still when reduced",
    sample: (l) => wrap(<ElStackAccordion openFirst
      rows={[{ q: w(l).a1!, a: w(l).b1! }, { q: w(l).a2!, a: w(l).b2! },
        { q: w(l).a3!, a: w(l).b3! }]} />) },
];
