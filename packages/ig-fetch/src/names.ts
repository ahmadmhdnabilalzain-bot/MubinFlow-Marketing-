// What may stand in an address or a folder name: an Instagram user
// name, and a post id of plain letters, digits, `_` and `-`.
export const isHandle = (h: string) =>
  /^[A-Za-z0-9._]{1,30}$/.test(h) && !/^\.+$/.test(h);
export const isPostId = (id: string) => /^[A-Za-z0-9_-]{1,100}$/.test(id);

export function checkHandle(h: string): string {
  if (!isHandle(h)) throw new Error("not an Instagram user name");
  return h;
}
export function checkPostId(id: string): string {
  if (!isPostId(id)) throw new Error("not a post id");
  return id;
}
