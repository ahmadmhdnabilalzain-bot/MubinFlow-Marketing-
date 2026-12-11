// IDML writer, from the published IDML specification (Adobe, "IDML
// File Format Specification"): a zip whose first entry is the
// uncompressed `mimetype`, then META-INF/container.xml, designmap.xml
// and the resource, master, spread and story parts. No file of any
// other product is copied, and no font file is bundled.
import { HEAD, NS, el } from "./xml";
import type { Template } from "./model";
import { backingXml, fontsXml, graphicXml, prefsXml, stylesXml, tagsXml }
  from "./parts";
import { masterXml, spreadXml, spreadsOf, storyXml } from "./spread";
import { type Entry, writeZip } from "./zipw";

export const MIMETYPE = "application/vnd.adobe.indesign-idml-package";

const containerXml = (): string => HEAD + el("container", { version:
  "2.0", xmlns: "urn:oasis:names:tc:opendocument:xmlns:container" },
  el("rootfiles", {}, el("rootfile", { "full-path": "designmap.xml",
    "media-type": "text/xml" })));

const buf = (s: string): Buffer => Buffer.from(s, "utf8");

export function writeIdml(t: Template): Buffer {
  const fonts = [...new Map(t.styles.map((s) => [s.font.ps, s.font]))
    .values()];
  const groups = spreadsOf(t.pages.length, t.facing);
  const parts: Entry[] = [];
  const spreadIds: string[] = [], storyIds: string[] = [];
  groups.forEach((g, i) => {
    const out = spreadXml(t, g, `us${i}`);
    spreadIds.push(out.id);
    parts.push({ name: `Spreads/Spread_${out.id}.xml`,
      data: buf(out.xml) });
    for (const s of out.stories) {
      storyIds.push(s.id);
      parts.push({ name: `Stories/Story_${s.id}.xml`,
        data: buf(storyXml(s.id, s.text, s.style)) });
    }
  });
  const map = HEAD + el("Document", { Self: "d", StoryList:
    storyIds.join(" "), ZeroPoint: "0 0", ActiveLayer: "ul",
    Name: t.title, "xmlns:idPkg": NS.match(/"([^"]+)"/)![1] }, [
    el("idPkg:Graphic", { src: "Resources/Graphic.xml" }),
    el("idPkg:Fonts", { src: "Resources/Fonts.xml" }),
    el("idPkg:Styles", { src: "Resources/Styles.xml" }),
    el("idPkg:Preferences", { src: "Resources/Preferences.xml" }),
    el("idPkg:Tags", { src: "XML/Tags.xml" }),
    el("Layer", { Self: "ul", Name: "Layer 1", Visible: true,
      Locked: false }),
    el("idPkg:MasterSpread", { src: "MasterSpreads/MasterSpread_ub.xml" }),
    ...spreadIds.map((s) => el("idPkg:Spread", { src:
      `Spreads/Spread_${s}.xml` })),
    el("idPkg:BackingStory", { src: "XML/BackingStory.xml" }),
    ...storyIds.map((s) => el("idPkg:Story", { src:
      `Stories/Story_${s}.xml` }))]);
  return writeZip([
    { name: "mimetype", data: buf(MIMETYPE) },
    { name: "META-INF/container.xml", data: buf(containerXml()) },
    { name: "designmap.xml", data: buf(map) },
    { name: "Resources/Graphic.xml", data: buf(graphicXml(t.swatches)) },
    { name: "Resources/Fonts.xml", data: buf(fontsXml(fonts)) },
    { name: "Resources/Styles.xml", data: buf(stylesXml(t.styles, t.rtl)) },
    { name: "Resources/Preferences.xml", data: buf(prefsXml(t)) },
    { name: "XML/Tags.xml", data: buf(tagsXml()) },
    { name: "XML/BackingStory.xml", data: buf(backingXml()) },
    { name: "MasterSpreads/MasterSpread_ub.xml", data: buf(masterXml()) },
    ...parts]);
}
