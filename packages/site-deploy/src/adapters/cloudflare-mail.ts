// The company mailbox behind the inbox port: Cloudflare's send_email
// binding, to our own verified address (the host and e-mail provider the
// filed Privacy page names). Sending is off until MAIL_SENDING is "on";
// with any setting missing there is no door, and the form then refuses
// rather than take what it cannot deliver.
import { plainInbox, type InboxPort }
  from "@payroll/marketing-site-forms";

export type SendEmail = { send(m: { from: string; to: string;
  subject: string; text: string }): Promise<{ messageId?: string }> };
export type MailEnv = {
  /** The `send_email` binding. */
  EMAIL?: SendEmail;
  SITE_FORM_INBOX?: string; MAIL_SENDING?: string;
  /** A sender on a domain onboarded for sending. */
  MAIL_FROM?: string;
};

export function mailDoor(env: MailEnv): InboxPort | undefined {
  const { EMAIL, MAIL_FROM: from } = env;
  if (env.MAIL_SENDING !== "on" || !EMAIL || !from
    || !env.SITE_FORM_INBOX) return;
  return plainInbox((note) => EMAIL.send({ from, to: note.to,
    subject: note.subject, text: note.text }));
}
