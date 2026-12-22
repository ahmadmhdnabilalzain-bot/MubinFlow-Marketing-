// The launch screens' words. A message too long for one line of the
// message file is kept in numbered parts (`key.1`, `key.2`, ...), the
// same count in each language, and read here as one.
import { getTranslations } from "next-intl/server";

type Values = Record<string, string>;

export async function launchWords(part: "access" | "domain") {
  const t = await getTranslations(`me.launch.${part}`);
  const one = (key: string, v?: Values) =>
    t(key as never, v as never) as string;
  const has = (key: string) => t.has(key as never);
  /** A plain string, or its numbered parts joined. */
  const say = (key: string, v?: Values): string => {
    const raw: unknown = t.raw(key as never);
    return raw !== null && typeof raw === "object"
      ? Object.keys(raw).map((i) => one(`${key}.${i}`, v)).join(" ")
      : one(key, v);
  };
  return { say, has };
}
