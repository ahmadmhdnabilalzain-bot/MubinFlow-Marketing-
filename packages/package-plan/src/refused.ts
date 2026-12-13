export class BeatsRefused extends Error {
  constructor(public id: string, public faults: string[]) {
    super(`beats refused for ${id}: ${faults.join("; ")}`);
  }
}
