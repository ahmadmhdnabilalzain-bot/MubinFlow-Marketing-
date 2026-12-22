export const CASES = [
  { id: "film", role: "copywriter", service: "social-content",
    actions: ["film-script"],
    system: "You are the copywriter of a UAE marketing agency.",
    task: "Write a spoken film scenario, about 30 seconds, for an "
      + "insurance brokerage in Dubai that helps small businesses compare "
      + "and renew their business cover. Give the on-screen action and the "
      + "spoken lines, beat by beat. English. Call it [Brokerage]; invent "
      + "no figures." },
  { id: "web", role: "copywriter", service: "website",
    actions: ["web-copy"],
    system: "You are the copywriter of a UAE marketing agency.",
    task: "Write the words of one web page section for an insurance "
      + "brokerage in Dubai: 'When you have to claim'. A heading, a short "
      + "intro, three steps and one button. English. Call it [Brokerage]; "
      + "invent no figures or promises." },
  { id: "picture", role: "generation-specialist", service: "website",
    actions: ["picture-person"], picture: true,
    system: "You write the prompt for one picture. Reply with the prompt "
      + "only.",
    task: "A website order for an insurance brokerage in Dubai. Write the "
      + "prompt for the picture beside the section 'When you have to "
      + "claim': a broker and a small-business owner going through a claim "
      + "together at the owner's workshop. The picture carries no words." },
];
