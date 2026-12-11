// Deliverability rules, on fixture DNS answers and a fixture report.
import { describe, expect, it } from "vitest";
import { checkDkim, checkDmarc, checkSpf, judgeRates, parseReport,
  rampPlan, spfLookups, summarise } from "../src/index";

const KEY2048 = "v=DKIM1; k=rsa; p=" + "A".repeat(392);
const KEY1024 = "v=DKIM1; k=rsa; p=" + "A".repeat(216);

describe("SPF", () => {
  it("passes a closed record", () => {
    expect(checkSpf(['"v=spf1 include:mailgun.org ~all"']).verdict)
      .toBe("ok");
  });
  it("fails +all, no all, and two records", () => {
    expect(checkSpf(["v=spf1 +all"]).verdict).toBe("fail");
    expect(checkSpf(["v=spf1 include:a.example"]).verdict).toBe("fail");
    expect(checkSpf(["v=spf1 -all", "v=spf1 ~all"]).verdict)
      .toBe("fail");
  });
  it("reports missing and counts lookups", () => {
    expect(checkSpf(["google-site-verification=x"]).verdict)
      .toBe("missing");
    const r = "v=spf1 " + Array.from({ length: 11 }, (_, i) =>
      `include:s${i}.example`).join(" ") + " ~all";
    expect(spfLookups(r)).toBe(11);
    expect(checkSpf([r]).verdict).toBe("fail");
  });
});

describe("DKIM", () => {
  it("reads key strength and revocation", () => {
    expect(checkDkim([KEY2048]).verdict).toBe("ok");
    expect(checkDkim([KEY1024]).verdict).toBe("warn");
    expect(checkDkim(["v=DKIM1; p="]).verdict).toBe("fail");
    expect(checkDkim([]).verdict).toBe("missing");
  });
});

describe("DMARC", () => {
  it("judges policy and reporting address", () => {
    const a = checkDmarc(["v=DMARC1; p=reject; rua=mailto:d@x.example"]);
    expect(a).toMatchObject({ verdict: "ok", policy: "reject" });
    expect(checkDmarc(["v=DMARC1; p=none; rua=mailto:d@x.example"])
      .verdict).toBe("warn");
    expect(checkDmarc(["v=DMARC1; p=bogus"]).verdict).toBe("fail");
    expect(checkDmarc([]).verdict).toBe("missing");
  });
});

describe("stop rules", () => {
  it("stops at 0.3 per cent complaints and 2 per cent bounces", () => {
    expect(judgeRates({ delivered: 997, bounced: 0, complaints: 3 }).call)
      .toBe("stop");
    expect(judgeRates({ delivered: 980, bounced: 20, complaints: 0 })
      .call).toBe("stop");
  });
  it("watches between the aim and the stop, goes below it", () => {
    expect(judgeRates({ delivered: 1000, bounced: 0, complaints: 2 })
      .call).toBe("watch");
    expect(judgeRates({ delivered: 2000, bounced: 10, complaints: 1 })
      .call).toBe("go");
  });
  it("does not judge a small sample unless already bad", () => {
    expect(judgeRates({ delivered: 50, bounced: 0, complaints: 0 }).call)
      .toBe("too-few");
    expect(judgeRates({ delivered: 40, bounced: 10, complaints: 0 }).call)
      .toBe("stop");
  });
});

describe("ramp", () => {
  it("doubles to the target and ends on it", () => {
    const r = rampPlan(400, 100);
    expect(r.days.map((d) => d.max)).toEqual([100, 100, 200, 200, 400]);
    expect(r.rules.join(" ")).toContain("sending stays off");
  });
});

const XML = `<?xml version="1.0"?><feedback>
<report_metadata><org_name>Receiver</org_name>
<report_id>r1</report_id><date_range><begin>100</begin>
<end>200</end></date_range></report_metadata>
<policy_published><domain>x.example</domain><p>none</p>
</policy_published>
<record><row><source_ip>192.0.2.1</source_ip><count>90</count>
<policy_evaluated><disposition>none</disposition><dkim>pass</dkim>
<spf>pass</spf></policy_evaluated></row>
<identifiers><header_from>x.example</header_from></identifiers></record>
<record><row><source_ip>203.0.113.9</source_ip><count>10</count>
<policy_evaluated><disposition>none</disposition><dkim>fail</dkim>
<spf>fail</spf></policy_evaluated></row>
<identifiers><header_from>x.example</header_from></identifiers></record>
</feedback>`;

describe("DMARC aggregate report", () => {
  it("parses and summarises", () => {
    const r = parseReport(XML);
    expect(r).toMatchObject({ org: "Receiver", domain: "x.example",
      policy: "none", begin: 100, end: 200 });
    expect(r.rows).toHaveLength(2);
    const s = summarise([r]);
    expect(s).toMatchObject({ total: 100, aligned: 90, failing: 10,
      passRate: 0.9 });
    expect(s.failingIps[0]?.ip).toBe("203.0.113.9");
  });
  it("refuses something that is not a report", () => {
    expect(() => parseReport("<html/>")).toThrow();
  });
});
