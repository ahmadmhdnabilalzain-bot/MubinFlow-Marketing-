// Words the AR notes must never contain: the Arabic here is matched,
// never shown.
// True when a line speaks of AR: the notes shown where AR is missing
// must never match it (no claim of a thing the device cannot do).
export const claimsAr = (text: string): boolean =>
  /\bAR\b|augmented|your space|مساحتك|الواقع المعزز/i.test(text);

