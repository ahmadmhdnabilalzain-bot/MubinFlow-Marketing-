export function groundFacts<T extends { palette?: string[];
  logo?: unknown }>(c: T, brand: { colours: string[] } | null | undefined,
  rule: { marketingLogoForGround(brand: unknown, ground: string | undefined,
    logo: unknown): unknown } | null | undefined): T & { palette: string[];
  logo: any };
