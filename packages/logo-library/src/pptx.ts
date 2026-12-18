// A PowerPoint file of picture slides: each slide holds one full-bleed
// picture with its words as the picture's alternative text, so a screen
// reader finds them. Written by hand (a zip of xml); no library.
import { marketingZip, type ZipEntry } from "./zip";

export type PptxSlide = { png: Uint8Array; alt: string };

const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
  + 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/'
  + 'relationships" xmlns:p="http://schemas.openxmlformats.org/'
  + 'presentationml/2006/main"';
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const REL = "http://schemas.openxmlformats.org/officeDocument/2006/"
  + "relationships";
const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g,
  "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rels = (items: [string, string, string][]): string => `${HEAD}<Rel`
  + `ationships xmlns="http://schemas.openxmlformats.org/package/2006/`
  + `relationships">${items.map(([id, t, to]) => `<Relationship Id="${id}" `
    + `Type="${REL}/${t}" Target="${to}"/>`).join("")}</Relationships>`;
const TREE = '<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/>'
  + '<p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>';

const LN = '<a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/>'
  + "</a:solidFill></a:ln>";
const FILL = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
const THEME = `${HEAD}<a:theme xmlns:a="http://schemas.openxmlformats.org/`
  + `drawingml/2006/main" name="Pack"><a:themeElements><a:clrScheme name="P">`
  + ["dk1", "lt1", "dk2", "lt2", "accent1", "accent2", "accent3", "accent4",
    "accent5", "accent6", "hlink", "folHlink"].map((k, i) => `<a:${k}>`
    + `<a:srgbClr val="${["111111", "FFFFFF", "333333", "F2F2F2", "2563EB",
      "16A34A", "F97316", "7C3AED", "E11D48", "0891B2", "2563EB",
      "7C3AED"][i]}"/></a:${k}>`).join("") + '</a:clrScheme><a:fontScheme '
  + 'name="P"><a:majorFont><a:latin typeface="Arial"/><a:ea typeface=""/>'
  + '<a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Arial"/>'
  + '<a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme>'
  + `<a:fmtScheme name="P"><a:fillStyleLst>${FILL.repeat(3)}</a:fillStyleLst>`
  + `<a:lnStyleLst>${LN.repeat(3)}</a:lnStyleLst><a:effectStyleLst>`
  + "<a:effectStyle><a:effectLst/></a:effectStyle>".repeat(3)
  + `</a:effectStyleLst><a:bgFillStyleLst>${FILL.repeat(3)}</a:bgFillStyleLst>`
  + "</a:fmtScheme></a:themeElements></a:theme>";

const slideXml = (alt: string): string => `${HEAD}<p:sld ${NS}><p:cSld>`
  + `${TREE}<p:pic><p:nvPicPr><p:cNvPr id="2" name="Slide" descr="${esc(alt)}"`
  + '/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/>'
  + '</p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/>'
  + '</a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext '
  + 'cx="12192000" cy="6858000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/>'
  + "</a:prstGeom></p:spPr></p:pic></p:spTree></p:cSld><p:clrMapOvr>"
  + "<a:masterClrMapping/></p:clrMapOvr></p:sld>";

export function marketingPptx(slides: PptxSlide[]): Uint8Array {
  if (slides.length === 0) throw new Error("a pptx needs at least one slide");
  const E = (path: string, text: string): ZipEntry => ({ path,
    data: Buffer.from(text, "utf8") });
  const types = `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/`
    + 'package/2006/content-types"><Default Extension="rels" ContentType="'
    + 'application/vnd.openxmlformats-package.relationships+xml"/><Default '
    + 'Extension="xml" ContentType="application/xml"/><Default Extension="png"'
    + ' ContentType="image/png"/><Override PartName="/ppt/presentation.xml" '
    + 'ContentType="application/vnd.openxmlformats-officedocument.'
    + 'presentationml.presentation.main+xml"/><Override PartName="/ppt/'
    + 'slideMasters/slideMaster1.xml" ContentType="application/vnd.'
    + 'openxmlformats-officedocument.presentationml.slideMaster+xml"/>'
    + '<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType='
    + '"application/vnd.openxmlformats-officedocument.presentationml.'
    + 'slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" '
    + 'ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>'
    + slides.map((_, i) => `<Override PartName="/ppt/slides/slide${i + 1}.xml"`
      + ' ContentType="application/vnd.openxmlformats-officedocument.'
      + 'presentationml.slide+xml"/>').join("") + "</Types>";
  const n = slides.length;
  const out: ZipEntry[] = [E("[Content_Types].xml", types),
    E("_rels/.rels", rels([["rId1", "officeDocument",
      "ppt/presentation.xml"]])),
    E("ppt/presentation.xml", `${HEAD}<p:presentation ${NS}><p:sldMasterIdLst>`
      + '<p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>'
      + `<p:sldIdLst>${slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="`
        + `rId${i + 2}"/>`).join("")}</p:sldIdLst><p:sldSz cx="12192000" `
      + 'cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/>'
      + "</p:presentation>"),
    E("ppt/_rels/presentation.xml.rels", rels([["rId1", "slideMaster",
      "slideMasters/slideMaster1.xml"], ...slides.map((_, i): [string, string,
      string] => [`rId${i + 2}`, "slide", `slides/slide${i + 1}.xml`]),
    [`rId${n + 2}`, "theme", "theme/theme1.xml"]])),
    E("ppt/slideMasters/slideMaster1.xml", `${HEAD}<p:sldMaster ${NS}>`
      + `<p:cSld>${TREE}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" `
      + 'bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3='
      + '"accent3" accent4="accent4" accent5="accent5" accent6="accent6" '
      + 'hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId '
      + 'id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>'),
    E("ppt/slideMasters/_rels/slideMaster1.xml.rels", rels([["rId1",
      "slideLayout", "../slideLayouts/slideLayout1.xml"], ["rId2", "theme",
      "../theme/theme1.xml"]])),
    E("ppt/slideLayouts/slideLayout1.xml", `${HEAD}<p:sldLayout ${NS} type=`
      + `"blank" preserve="1"><p:cSld name="Blank">${TREE}</p:spTree></p:cSld>`
      + "<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>"),
    E("ppt/slideLayouts/_rels/slideLayout1.xml.rels", rels([["rId1",
      "slideMaster", "../slideMasters/slideMaster1.xml"]])),
    E("ppt/theme/theme1.xml", THEME)];
  slides.forEach((s, i) => {
    out.push(E(`ppt/slides/slide${i + 1}.xml`, slideXml(s.alt)),
      E(`ppt/slides/_rels/slide${i + 1}.xml.rels`, rels([["rId1",
        "slideLayout", "../slideLayouts/slideLayout1.xml"], ["rId2", "image",
        `../media/image${i + 1}.png`]])),
      { path: `ppt/media/image${i + 1}.png`, data: s.png });
  });
  return marketingZip(out);
}
