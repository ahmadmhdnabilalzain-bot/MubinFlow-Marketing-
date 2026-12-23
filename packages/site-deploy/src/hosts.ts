// What each host type needs from the client, what to delete at the
// end, and how a release is rolled back. Facts: docs/benchmarks/
// web-hosting (read 2026-12-11); a fact not re-read there is marked.
export type HostType =
  | "sftp" | "cpanel" | "wordpress" | "vercel" | "netlify" | "cloudflare";

export type HostFacts = {
  label: string;
  /** The smallest grant that does the job, in the host's own words. */
  grant: string;
  /** Where in the host's settings the client makes it. */
  where: string;
  /** Non-secret facts the form asks for besides the secret. */
  fields: readonly string[];
  /** What the client deletes at hand-over, and where. */
  revoke: readonly string[];
  /** Whether the host can hold protected staging itself. */
  stagingOnHost: boolean;
  rollback: "promote-previous" | "restore-files" | "restore-content";
  /** True where the smallest grant is still broad. */
  broad: boolean;
};

export const HOSTS: Record<HostType, HostFacts> = {
  sftp: {
    label: "SFTP or FTP account",
    grant: "one account limited to one folder, with an end date",
    where: "your host's control panel, FTP accounts",
    fields: ["host", "port", "username", "folder"],
    revoke: ["Delete the FTP/SFTP account in your control panel.",
      "Delete any SSH key we were asked to add."],
    stagingOnHost: false, rollback: "restore-files", broad: false,
  },
  cpanel: {
    label: "cPanel",
    grant: "an API token with an expiry; no owner login",
    where: "cPanel, Security, Manage API Tokens",
    fields: ["host", "cpanelUser", "docroot"],
    revoke: ["Revoke the API token in cPanel, Manage API Tokens.",
      "Delete any FTP account or subdomain we created for staging."],
    stagingOnHost: true, rollback: "restore-files", broad: true,
  },
  wordpress: {
    label: "WordPress",
    grant: "an application password for one named editor user",
    where: "WordPress admin, Users, Profile, Application Passwords",
    fields: ["siteUrl", "wpUser"],
    revoke: ["Revoke the application password in your profile.",
      "Remove or keep each user we created (listed in the hand-over)."],
    stagingOnHost: false, rollback: "restore-content", broad: true,
  },
  vercel: {
    label: "Vercel",
    grant: "an access token scoped to the one team, with an expiry",
    where: "Vercel, Account Settings, Tokens",
    fields: ["teamId", "projectName"],
    revoke: ["Delete the token in Vercel, Account Settings, Tokens.",
      "Remove any collaborator seat we were given."],
    stagingOnHost: true, rollback: "promote-previous", broad: false,
  },
  netlify: {
    label: "Netlify",
    grant: "a personal access token with an expiry, for one site",
    where: "Netlify, User settings, Applications, Personal access tokens",
    fields: ["siteId"],
    revoke: ["Revoke the personal access token in Netlify.",
      "Remove any team member seat we were given."],
    stagingOnHost: true, rollback: "promote-previous", broad: true,
  },
  cloudflare: {
    label: "Cloudflare",
    grant: "an API token limited to the one zone (DNS edit) and the one "
      + "Pages project, with an expiry",
    where: "Cloudflare, My Profile, API Tokens",
    fields: ["accountId", "zoneId", "projectName"],
    revoke: ["Delete the API token in Cloudflare, My Profile, API Tokens.",
      "Roll any key we were shown only once."],
    stagingOnHost: true, rollback: "promote-previous", broad: false,
  },
};

export const HOST_TYPES = Object.keys(HOSTS) as HostType[];
export const isHostType = (v: unknown): v is HostType =>
  typeof v === "string" && Object.hasOwn(HOSTS, v);

/** The hosts a live launch is built and tested for, so the only ones a
 * client is offered. Not SFTP or FTP: no client for them is connected.
 * Not WordPress: its connector writes pages and posts and cannot carry
 * a built site's styles, scripts and pictures. */
export const LAUNCH_HOSTS = ["cloudflare", "cpanel", "netlify",
  "vercel"] as const;
export type LaunchHost = (typeof LAUNCH_HOSTS)[number];

export const HOST_PURPOSE = "site-host";
