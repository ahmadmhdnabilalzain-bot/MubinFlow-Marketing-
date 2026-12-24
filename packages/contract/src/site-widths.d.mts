export declare const SITE_WIDTHS:
  readonly [320, 390, 768, 844, 1024, 1440, 1920];
export declare const PHONE: 390;
export declare const DESK: 1440;
export declare const SIDEWAYS: 844;
export declare function pageHeight(width: number, upright: number): number;
export declare function isPhoneWidth(width: number): boolean;
export declare function someWidths<W extends
  (typeof SITE_WIDTHS)[number]>(...widths: W[]): readonly W[];
