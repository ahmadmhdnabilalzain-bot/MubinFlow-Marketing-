export declare const FILM_SIZES: Readonly<{
  names: readonly string[]; maxShortSide: number; maxLongSide: number;
}>;
export declare function filmSizeProblem(width: number, height: number):
  string | null;
export declare function filmSizeNameProblem(name: string): string | null;
