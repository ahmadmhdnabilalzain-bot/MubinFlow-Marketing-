import type { HttpResponse, Walled } from "./types";

const WALL_MESSAGES = ["login_required", "checkpoint_required",
  "challenge_required", "feedback_required", "consent_required"];

/** True when the answer asks us to slow down. */
export function isSlowDown(r: HttpResponse): boolean {
  if (r.status === 429) return true;
  return /please wait a few minutes/i.test(r.text.slice(0, 2000));
}

/** Detects a sign-in wall, a check or a block. Never worked around. */
export function detectWall(r: HttpResponse): Walled | null {
  const loc = r.headers["location"] ?? r.headers["Location"] ?? "";
  if (r.status >= 300 && r.status < 400 && /accounts\/login/.test(loc)) {
    return wall(r, `redirect to ${loc}`);
  }
  const head = r.text.slice(0, 4000);
  for (const m of WALL_MESSAGES) {
    if (head.includes(`"${m}"`) || head.includes(`"message":"${m}`)) {
      return wall(r, m);
    }
  }
  if (/checkpoint_url|\/challenge\//.test(head)) {
    return wall(r, "challenge page");
  }
  if ((r.status === 401 || r.status === 403) &&
    !/please wait/i.test(head)) {
    return wall(r, `refused with ${r.status}`);
  }
  if (r.status === 200 && /<form[^>]+loginForm|id="loginForm"/.test(head)) {
    return wall(r, "sign-in form");
  }
  return null;
}

function wall(r: HttpResponse, seen: string): Walled {
  return { status: "walled", seen, httpStatus: r.status };
}
