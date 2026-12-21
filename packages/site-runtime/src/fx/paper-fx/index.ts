// Paper effects: sticker peel, ticket tear and 3D card flip. Each is a
// mount function that takes an element and the page's Env, plus pure
// functions that hold the geometry so the rules can be proved apart
// from a browser.
export * from "./geometry";
export * from "./events";
export * from "./peel";
export * from "./flap";
export * from "./tear";
export * from "./flip";
