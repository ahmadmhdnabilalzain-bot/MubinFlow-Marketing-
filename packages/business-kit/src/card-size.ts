// The UAE business card, in millimetres: the one place these figures are
// written. The print files and the client's usage guide both read them.

/** 90 x 50 mm trim (org/settled/RULINGS.md); a printer's sheet wins. */
export const CARD: [number, number] = [90, 50];
export const BLEED = 3;
/** Every printed item keeps at least SAFE inside the cut. */
export const SAFE = 5;
/** A business card keeps more. */
export const CARD_SAFE = 6;
