// Browser bundle for the tests and the lab page: puts the module on window.
import * as g from "./index";
(window as unknown as { glyph: typeof g }).glyph = g;
