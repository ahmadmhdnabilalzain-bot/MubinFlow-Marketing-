// The record of a run: what each stage reached, and every finding, a
// place the chain broke, is stubbed or needs a part not yet wired.
export type Rank = 1 | 2 | 3 | 4;

/** 1 stops a real client at once; 4 is a loose end. */
export type Finding = { id: string; rank: Rank; stage: string;
  file: string; what: string; reason: string };

/** How a stage ran: by the pilot's driver, by the host's own services,
 * by a package called on its own, or by a stand-in written here. */
export type How = "driver" | "host" | "alone" | "stand-in" | "none";

export type Stage = { name: string; reached: boolean; how: How;
  note: string };

export class Trace {
  readonly stages: Stage[] = [];
  readonly findings: Finding[] = [];
  stage(name: string, reached: boolean, how: How, note: string) {
    this.stages.push({ name, reached, how, note });
    return reached;
  }
  find(f: Finding) {
    if (!this.findings.some((x) => x.id === f.id)) this.findings.push(f);
  }
}
