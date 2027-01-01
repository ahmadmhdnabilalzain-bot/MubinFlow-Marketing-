// The client's logo, attached in the chat as a client does, and an agent
// that names the attached file on the logo line, as the seat must.
import type { MarketingIntakeAgent } from "@payroll/marketing/marketing";

export const logoFiles = () => [{ name: "logo.svg",
  bytes: new TextEncoder().encode(
    "<svg xmlns='http://www.w3.org/2000/svg'/>") }];

export const naming = (agent: MarketingIntakeAgent): MarketingIntakeAgent =>
  async (i) => {
    const t = await agent(i);
    const file = i.state.uploads.at(-1)?.ref;
    return t.floor && file ? { ...t, floor: t.floor.map((f) =>
      f.field === "logoFiles" ? { ...f, file } : f) } : t;
  };
