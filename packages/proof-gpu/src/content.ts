// All the words of the site, in both languages, from one source. A
// company that does not exist: Nuqta Water Engineering is invented for
// this proof. The Arabic has not been read by a native reader.
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/proof-gpu-content.json";
const arIn = marketingArabicIn("proof-gpu-content", arGroup);
export type Lang = "en" | "ar";
export type Dict = Record<string, string>;

const en: Dict = {
  title: "Nuqta Water Engineering: where the sea becomes water",
  desc: "Seawater reverse-osmosis plants for the Gulf, engineered " +
    "from the intake channel to the brine return.",
  skip: "Skip to the content",
  brand: "Nuqta",
  brand_sub: "Water Engineering",
  nav_process: "How a plant works",
  nav_basis: "Design basis",
  nav_services: "Services",
  nav_contact: "Contact",
  switch: "العربية",
  eyebrow: "Seawater desalination engineering",
  h1: "Where the sea becomes water.",
  lede: "Nuqta engineers seawater reverse-osmosis plants for the Gulf, " +
    "from the intake channel to the brine return.",
  cta: "Book a plant review",
  more: "See how a plant works",
  legend_salt: "Salt: held back at the membrane",
  legend_fresh: "Fresh water: passes through",
  field_alt: "An animated picture of the process. Particles of seawater " +
    "flow towards a membrane. Salt, in amber, is held back and slides " +
    "away as brine. Fresh water, in cyan, passes through and runs on. " +
    "Moving the pointer pushes the particles aside.",
  status_webgpu: "Drawn with WebGPU compute, {n} particles",
  status_webgl2: "Drawn with WebGL2, {n} particles",
  status_poster: "Still picture, no animation",
  pause: "Pause animation",
  resume: "Resume animation",
  process_h: "From intake to brine return",
  process_p: "Four stages, each designed so the next one has less to do.",
  s1_h: "Intake",
  s1_p: "An open or beach-well intake, screened so shells, sand and " +
    "weed stay out of the plant.",
  s2_h: "Pre-treatment",
  s2_p: "Filtration and dosing prepare the water, so the membranes " +
    "stay clean and last longer.",
  s3_h: "Membrane",
  s3_p: "High pressure pushes water through the membrane. The salt " +
    "stays behind in a concentrated stream.",
  s4_h: "Brine return",
  s4_p: "The concentrate is diluted and returned away from the " +
    "intake, so the sea is not asked to take it twice.",
  basis_h: "Design basis",
  basis_p: "Typical ranges for seawater reverse osmosis, for " +
    "orientation only. They are not a guarantee or a quotation.",
  b1_n: "40 to 50 %",
  b1_p: "of the intake leaves as fresh water",
  b2_n: "3 to 4 kWh",
  b2_p: "of energy for each cubic metre, in a modern plant",
  b3_n: "99.7 %+",
  b3_p: "of the salt held back by a seawater membrane",
  services_h: "What we do",
  v1_h: "Feasibility and pilot",
  v1_p: "Site, water source and demand, tested on a small pilot " +
    "before a large decision.",
  v2_h: "Detailed design",
  v2_p: "Process, hydraulics and layout drawn so the plant can be " +
    "built, run and maintained.",
  v3_h: "Commissioning support",
  v3_p: "Engineers on site from first water to steady running.",
  contact_h: "Book a plant review",
  contact_p: "Tell us the site, the daily volume and the water source. " +
    "We reply in writing.",
  contact_cta: "Email the engineering team",
  foot: "Nuqta Water Engineering is an invented company; this is a " +
    "demonstration site.",
  nf_h: "That page is not here.",
  nf_p: "The address may have changed. The home page has the way in.",
  nf_cta: "Back to the home page",
};

const ar: Dict = {
  title: arIn("k001", "Nuqta Water Engineering: where the sea becomes water"),
  desc:
    arIn("k002",
      "Seawater reverse-osmosis plants for the Gulf, engineered from the "
      + "intake channel to the brine return."),
  skip: arIn("k003", "Skip to the content"),
  brand: arIn("k004", "Nuqta"),
  brand_sub: arIn("k005", "Water Engineering"),
  nav_process: arIn("k006", "How a plant works"),
  nav_basis: arIn("k007", "Design basis"),
  nav_services: arIn("k008", "Services"),
  nav_contact: arIn("k009", "Contact"),
  switch: "English",
  eyebrow: arIn("k010", "Seawater desalination engineering"),
  h1: arIn("k011", "Where the sea becomes water."),
  lede:
    arIn("k012",
      "Nuqta engineers seawater reverse-osmosis plants for the Gulf, "
      + "from the intake channel to the brine return."),
  cta: arIn("k013", "Book a plant review"),
  more: arIn("k014", "See how a plant works"),
  legend_salt: arIn("k015", "Salt: held back at the membrane"),
  legend_fresh: arIn("k016", "Fresh water: passes through"),
  field_alt:
    arIn("k017",
      "An animated picture of the process. Particles of seawater flow "
      + "towards a membrane. Salt, in amber, is held back and slides away "
      + "as brine. Fresh water, in cyan, passes through and runs on. "
      + "Moving the pointer pushes the particles aside."),
  status_webgpu: arIn("k018", "Drawn with WebGPU compute, {n} particles"),
  status_webgl2: arIn("k019", "Drawn with WebGL2, {n} particles"),
  status_poster: arIn("k020", "Still picture, no animation"),
  pause: arIn("k021", "Pause animation"),
  resume: arIn("k022", "Resume animation"),
  process_h: arIn("k023", "From intake to brine return"),
  process_p:
    arIn("k024", "Four stages, each designed so the next one has less to do."),
  s1_h: arIn("k025", "Intake"),
  s1_p:
    arIn("k026",
      "An open or beach-well intake, screened so shells, sand and weed "
      + "stay out of the plant."),
  s2_h: arIn("k027", "Pre-treatment"),
  s2_p:
    arIn("k028",
      "Filtration and dosing prepare the water, so the membranes stay "
      + "clean and last longer."),
  s3_h: arIn("k029", "Membrane"),
  s3_p:
    arIn("k030",
      "High pressure pushes water through the membrane. The salt stays "
      + "behind in a concentrated stream."),
  s4_h: arIn("k031", "Brine return"),
  s4_p:
    arIn("k032",
      "The concentrate is diluted and returned away from the intake, so "
      + "the sea is not asked to take it twice."),
  basis_h: arIn("k033", "Design basis"),
  basis_p:
    arIn("k034",
      "Typical ranges for seawater reverse osmosis, for orientation "
      + "only. They are not a guarantee or a quotation."),
  b1_n: arIn("k035", "40 to 50 %"),
  b1_p: arIn("k036", "of the intake leaves as fresh water"),
  b2_n: arIn("k037", "3 to 4 kWh"),
  b2_p: arIn("k038", "of energy for each cubic metre, in a modern plant"),
  b3_n: "+٩٩٫٧٪",
  b3_p: arIn("k039", "of the salt held back by a seawater membrane"),
  services_h: arIn("k040", "What we do"),
  v1_h: arIn("k041", "Feasibility and pilot"),
  v1_p:
    arIn("k042",
      "Site, water source and demand, tested on a small pilot before a "
      + "large decision."),
  v2_h: arIn("k043", "Detailed design"),
  v2_p:
    arIn("k044",
      "Process, hydraulics and layout drawn so the plant can be built, "
      + "run and maintained."),
  v3_h: arIn("k045", "Commissioning support"),
  v3_p: arIn("k046", "Engineers on site from first water to steady running."),
  contact_h: arIn("k047", "Book a plant review"),
  contact_p:
    arIn("k048",
      "Tell us the site, the daily volume and the water source. We reply "
      + "in writing."),
  contact_cta: arIn("k049", "Email the engineering team"),
  foot:
    arIn("k050",
      "Nuqta Water Engineering is an invented company; this is a "
      + "demonstration site."),
  nf_h: arIn("k051", "That page is not here."),
  nf_p:
    arIn("k052", "The address may have changed. The home page has the way in."),
  nf_cta: arIn("k053", "Back to the home page"),
};

export const DICT: Record<Lang, Dict> = { en, ar };
export const DIR: Record<Lang, "ltr" | "rtl"> = { en: "ltr", ar: "rtl" };
