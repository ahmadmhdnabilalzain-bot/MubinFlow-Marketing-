// A registrar with no API (tasjeel.ae, GoDaddy and the like): we write
// the exact steps for the client and report that this is the client's
// hand. We never log in, never ask for the registrar password, and
// never touch ownership, contacts, transfer or the authorisation code.
export type RegistrarChange =
  | { kind: "nameservers"; servers: string[] }
  | { kind: "records"; rows: string[] };

export type ClientSteps = {
  automated: false; registrar: string; steps: string[];
  report: string; never: string[];
};

export const NEVER_TOUCHED = ["domain owner (registrant)",
  "registrant and admin contacts", "domain transfer",
  "the authorisation (EPP) code", "renewal and payment"];

/** The exact steps the client follows at their own registrar. */
export function registrarSteps(
  registrar: string, c: RegistrarChange,
): ClientSteps {
  const what = c.kind === "nameservers"
    ? `Set the name servers to exactly: ${c.servers.join(", ")}.`
    : `Add or change exactly these records: ${c.rows.join("; ")}.`;
  return { automated: false, registrar, steps: [
    `Sign in to your ${registrar} account yourself.`,
    "Open the domain, then its DNS or name-server settings.",
    "Write down what is there now before you change anything.",
    what,
    "Save, and tell us the time you saved. We then check the change.",
    "Do not change the owner, contacts or transfer settings.",
    "Never send us your registrar password or code."],
  report: `${registrar} has no API we can use: the client makes this `
    + "change by hand; the triage seat is told", never: NEVER_TOUCHED };
}
