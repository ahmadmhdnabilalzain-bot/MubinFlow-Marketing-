// The only two records the agent ever writes for the client (LEDGER
// 4mb): A at the apex to our host's address, CNAME at www to our
// host's name. It narrows the grant gate: anything else, the gate's
// own refusals aside (mail, other types, other domains), is refused
// here, whatever the grant would allow.
import type { ChangeRequest, ExtraRule } from "./grant";

export type SiteRecords = { ip: string; cname: string };
export type WantedChange = ChangeRequest & {
  recordType: "A" | "CNAME"; value: string;
};

const bare = (n: string) => n.toLowerCase().replace(/\.$/, "");

/** The two changes that connect `domain`, in the order they are made. */
export function marketingSiteChanges(domain: string, r: SiteRecords):
WantedChange[] {
  return [
    { kind: "record-set", name: domain, recordType: "A", value: r.ip },
    { kind: "record-set", name: `www.${domain}`, recordType: "CNAME",
      value: r.cname },
  ];
}

/** The rule: nothing but the two wanted changes. */
export function marketingSiteRule(domain: string, r: SiteRecords):
ExtraRule {
  return (c) => {
    const type = (c.recordType ?? "").toUpperCase();
    const hit = marketingSiteChanges(domain, r).some((w) =>
      c.kind === w.kind && type === w.recordType
      && bare(c.name) === w.name && c.value === w.value);
    return hit ? undefined : `only A ${domain} and CNAME www.${domain} `
      + "to our host are ever written";
  };
}
