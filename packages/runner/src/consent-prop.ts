// The field every agent that answers a client's message fills beside its
// reply: what that message said of using a picture or a page.
export const consentProp = { type: "array", description: "Required when "
  + "`picturesOfTheirs` is not empty: one entry for EVERY picture there, "
  + "saying what the client's latest message says of using it. `picture`: the "
  + "file's name or the page's address; `*` when it is not one thing. "
  + "`says`: not_mentioned (the message is not about using it), yes (a "
  + "plain agreement to what you asked), no (a refusal or "
  + "a change of mind, however worded), unclear (anything else: a "
  + "condition, a doubt, mixed words). An edit of a design (a shadow, a "
  + "background, a line) is not about this. When unclear, ask them once, "
  + "in plain words, to answer yes or no.", items: { type: "object",
  required: ["picture", "says"], properties: { picture: { type: "string" },
    says: { enum: ["yes", "no", "unclear", "not_mentioned"] } } } };
