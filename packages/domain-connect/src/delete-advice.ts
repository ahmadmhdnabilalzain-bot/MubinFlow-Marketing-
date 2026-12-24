// A token given before 4rz is still the client's to delete.
const PAGE = "dash.cloudflare.com/profile/api-tokens";

/** Where the client deletes the token. */
export function marketingCfDeleteAdvice(): string {
  return `Delete the token: open ${PAGE} (My Profile > API `
    + "Tokens), open the three dot menu next to \"Website hosting "
    + "(expires)\" and delete it. We keep no copy.";
}
