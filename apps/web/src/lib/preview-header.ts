// The name of the header that carries a preview's signed link. A plain
// module: the viewer (a client file) and the tile route (a server file)
// both import it, because a server file cannot take a value from a
// "use client" file.
export const PREVIEW_TOKEN_HEADER = "x-preview-token";
