import { MarketingCommandPalette, MarketingDropdownMenu,
  MarketingSearchField } from "../components/menus";
import { FOCUS, MOTION_STILL, TARGETS } from "./common";
import type { MarketingSpec } from "../spec";

const ITEM = "MarketingMenuItem|label, href, note, icon.";
export const MENU_SPECS: MarketingSpec[] = [
  { id: "dropdown-menu", name: "MarketingDropdownMenu", family: "nav",
    summary: "A button that opens a short list of links.",
    props: ["label*|string|Text of the button.",
      `items*|MarketingMenuItem[]|${ITEM.split("|")[1]}`,
      "defaultOpen|boolean|Start with the list open."],
    parts: ["Button|button|button with expanded state|aria-expanded=",
      "List|ul|list of links|<ul", "Link|a|link with a short note|<small"],
    keyboard: ["Enter or Space opens the list; Down and Up move between "
      + "the links; Home and End jump; Escape closes it and returns to "
      + "the button.", TARGETS, FOCUS],
    screenReader: ["The button reports expanded or collapsed.",
      "The list is plain links, so no menu role is promised."],
    motion: MOTION_STILL,
    sample: (s) => <div className="mf-section mf-menu-demo">
      <MarketingDropdownMenu label={s.menus.dropdown.label}
        items={s.menus.dropdown.items} defaultOpen /></div> },
  { id: "search-field", name: "MarketingSearchField", family: "nav",
    summary: "A search form with one field, a button and quick links.",
    props: ["label*|string|Name of the search for readers.",
      "placeholder*|string|Hint inside the field.",
      "submitLabel*|string|Text of the button.",
      "action|string|Where the form is sent.",
      "suggestionsLabel|string|Name of the quick links.",
      `suggestions|MarketingMenuItem[]|${ITEM.split("|")[1]}`],
    parts: ["Form|form|search landmark|role=\"search\"",
      "Field|input type=search|search box with a label|type=\"search\"",
      "Button|button|submit button|type=\"submit\"",
      "Quick links|nav > ul|list of links|<nav"],
    keyboard: ["Tab moves to the field, the button and the quick links; "
      + "Enter submits.", TARGETS, FOCUS],
    screenReader: ["The form is a search landmark; the field has a label "
      + "that is read although it is not drawn."],
    motion: MOTION_STILL,
    sample: (s) => <div className="mf-section"><MarketingSearchField
      label={s.menus.search.label} placeholder={s.menus.search.placeholder}
      submitLabel={s.menus.search.submit}
      suggestionsLabel={s.menus.search.quick}
      suggestions={s.menus.search.items} /></div> },
  { id: "command-palette", name: "MarketingCommandPalette",
    family: "nav",
    summary: "A panel that filters a list of commands as the visitor "
      + "types.",
    props: ["label*|string|Name of the panel.",
      "placeholder*|string|Hint inside the field.",
      "groups*|MarketingCommandGroup[]|heading and items of each group.",
      "empty*|string|Said when nothing matches."],
    parts: ["Panel|section|region named by its label|<section",
      "Field|input type=search|search box with a label|type=\"search\"",
      "Status|p|count of matches, read aloud|role=\"status\"",
      "Group|ul|list named by its heading|aria-label="],
    keyboard: ["Type to filter; Down moves from the field into the links "
      + "and between them; Up goes back; Enter follows a link.", TARGETS,
    FOCUS],
    screenReader: ["The number of matches, or the empty message, is "
      + "announced as the visitor types."],
    motion: MOTION_STILL,
    sample: (s) => <div className="mf-section"><MarketingCommandPalette
      label={s.menus.command.label}
      placeholder={s.menus.command.placeholder}
      groups={s.menus.command.groups} empty={s.menus.command.empty} />
    </div> },
];
