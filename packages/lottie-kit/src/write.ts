// Writing a file: it must pass our own checks and the official Lottie
// schema, or nothing is written and the reasons come back in words.
import { writeFileSync } from "node:fs";
import { toJson } from "./build";
import { specProblems } from "./spec";
import type { Lottie } from "./types";
import { validate } from "./validate";

export class LottieRefused extends Error {
  readonly reasons: string[];
  constructor(reasons: string[]) {
    super(`The Lottie file was refused: ${reasons.join("; ")}`);
    this.name = "LottieRefused";
    this.reasons = reasons;
  }
}

/** Every reason this file cannot be shipped; empty when it can. */
export function lottieProblems(file: unknown): string[] {
  return [...validate(file), ...specProblems(file)];
}

/** Writes compact JSON, or throws LottieRefused and writes nothing. */
export function writeLottie(path: string, file: Lottie): string {
  const bad = lottieProblems(file);
  if (bad.length) throw new LottieRefused(bad);
  const json = toJson(file);
  writeFileSync(path, json);
  return json;
}
