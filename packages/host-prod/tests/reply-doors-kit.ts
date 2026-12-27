// Stand-in comment doors: every platform that has comments can be read,
// as a server that sells ads needs. Nothing is called.
import { adsDoorsOf, type ProdHost } from "../src";

const door = { read: async () => [], write: async () => true };

export const joinReplyDoors = (h: ProdHost) => adsDoorsOf(h, { doors: {
  meta: door, tiktok: door, google: door, linkedin: door, x: door } });
