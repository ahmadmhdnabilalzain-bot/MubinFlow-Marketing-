/* Fictional demo order. Five services, five rings. */
export const SERVICES = [
  { id: 0, key: "sv1", prog: 4 / 8, to: "job", ic: "orders" },
  { id: 1, key: "sv2", prog: 3 / 8, to: "chat", ic: "orders" },
  { id: 2, key: "sv3", prog: 2 / 8, to: "approve", ic: "orders" },
  { id: 3, key: "sv4", prog: 1 / 8, to: "chat", ic: "orders" },
  { id: 4, key: "sv5", prog: 0.5 / 8, to: "chat", ic: "orders" },
];
export const STAGES = [
  "brief",
  "research",
  "strategy",
  "concepts",
  "build",
  "review",
  "approval",
  "launch",
];
export const TEAM = [
  { k: "cd", i: "L" },
  { k: "st", i: "K" },
  { k: "cp", i: "S" },
  { k: "fe", i: "Y" },
  { k: "ad", i: "A" },
];
