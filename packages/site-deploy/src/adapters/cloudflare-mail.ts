// The company mailbox behind the email connector's port: its Mailgun
// account, the address from SITE_FORM_INBOX. Real sending is off until
// MAIL_SENDING is "on"; with any setting missing there is no door, and
// the form then refuses rather than take what it cannot deliver.
import { marketingMintCapabilities } from "@payroll/marketing/capability";
import { createEmailConnector, type EmailOptions }
  from "@payroll/marketing-connect-email";
import { emailInbox, type InboxPort }
  from "@payroll/marketing-site-forms";

export type MailEnv = {
  SITE_FORM_INBOX?: string; MAIL_SENDING?: string;
  MAILGUN_API_KEY?: string; MAIL_DOMAIN?: string; MAIL_FROM?: string;
  /** When the company wrote that its mailbox may get these notes. */
  MAIL_AUTHORISED_AT?: string; MAIL_STOP_URL?: string;
};

const ok = <T extends object>(v: T) => ({ ok: true as const, ...v });
const no = async () => ({ ok: false as const,
  code: "not-permitted" as const, message: "this host only opens" });

/** The one key this host has, read from its secret setting. */
const secrets = (key: string) => ({ seal: no, forget: no,
  open: async () => ok({ value: key }) }) as EmailOptions["secrets"];

async function txt(name: string): Promise<string[]> {
  const res = await fetch("https://cloudflare-dns.com/dns-query?type=TXT"
    + `&name=${encodeURIComponent(name)}`,
  { headers: { accept: "application/dns-json" } });
  const body = await res.json() as { Answer?: { data: string }[] };
  return (body.Answer ?? []).map((a) => a.data.replace(/"\s*"/g, "")
    .replace(/^"|"$/g, ""));
}

/** Gulf time is UTC+4 the year round. */
const clock = {
  now: async () => ok({ instant: new Date().toISOString() }),
  localDate: async () => ok({ date: new Date(Date.now() + 4 * 3_600_000)
    .toISOString().slice(0, 10) }),
};

const NEEDS = ["SITE_FORM_INBOX", "MAILGUN_API_KEY", "MAIL_DOMAIN",
  "MAIL_FROM", "MAIL_AUTHORISED_AT", "MAIL_STOP_URL"] as const;

export function mailDoor(env: MailEnv): InboxPort | undefined {
  if (env.MAIL_SENDING !== "on" || NEEDS.some((k) => !env[k])) return;
  const made = marketingMintCapabilities({}, ["platform-token"]);
  if (!made.ok) return;
  const email = createEmailConnector({
    secrets: secrets(env.MAILGUN_API_KEY!), dns: txt,
    adapter: made.capabilities.adapter, keyRef: () => "MAILGUN_API_KEY",
    clock,
  } as EmailOptions);
  return emailInbox(email, { domain: env.MAIL_DOMAIN!,
    from: { address: env.MAIL_FROM! },
    authorisedAt: env.MAIL_AUTHORISED_AT!,
    unsubscribe: { urlTemplate: env.MAIL_STOP_URL! } });
}
