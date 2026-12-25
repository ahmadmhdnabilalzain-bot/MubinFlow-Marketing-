// The one switch of the chats held by the runner's agents: on or off. It
// names no model: each agent runs on its own (5dh).
export const chatOn = () => process.env["MARKETING_CHAT"] === "on";
