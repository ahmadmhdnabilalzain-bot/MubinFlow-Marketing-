// What no page read could give, so no profile states it.
export const NOT_FOUND: readonly { where: string; what: string }[] = [
  { where: "x (organic)", what: "The help pages for video, photos, "
    + "GIFs, Premium length and the profile photo answered the "
    + "reader with a bot check (HTTP 403); only the developer page "
    + "was read. X profile photo and header sizes are not found." },
  { where: "x-ads", what: "The size and weight of ad card images." },
  { where: "tiktok", what: "A delivered size, bit rate, sound "
    + "settings, loudness and cover size for organic video." },
  { where: "snapchat", what: "Organic delivered size, bit rate, "
    + "sound, and the safe zone." },
  { where: "snapchat-ads", what: "The 150 px safe zone is not in the "
    + "text of the page read." },
  { where: "instagram, linkedin, facebook", what: "The bit rate above "
    + "which a re-encode happens; no page states it." },
  { where: "all platforms", what: "A loudness target: no page read "
    + "states one." },
  { where: "pinterest, threads, whatsapp", what: "No profile: the "
    + "contract names none of the three as a platform." },
];
