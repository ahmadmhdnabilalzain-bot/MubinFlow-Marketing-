// The field every agent that answers a client's message fills beside its
// reply: what that message said of using a picture or a page.
export const consentProp = { type: "array", description: "Only when the "
  + "client's latest message says something about whether we may use a "
  + "picture, photo, page, face or person of theirs. `picture`: the "
  + "file's name or the page's address; `*` when it is not one thing. "
  + "`says`: yes (a plain agreement to what you asked), no (a refusal or "
  + "a change of mind, however worded), unclear (anything else: a "
  + "condition, a doubt, mixed words). An edit of a design (a shadow, a "
  + "background, a line) is not about this. When unclear, ask them once, "
  + "in plain words, to answer yes or no.", items: { type: "object",
  required: ["picture", "says"], properties: { picture: { type: "string" },
    says: { enum: ["yes", "no", "unclear"] } } } };
