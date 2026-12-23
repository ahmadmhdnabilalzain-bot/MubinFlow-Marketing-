// A model answer that is still in the provider's batch: not a failure.
// The step that asked is made again at a later tick, and no attempt of
// it is counted.
export class BatchPending extends Error {
  constructor() {
    super("the answer is still in the batch");
    this.name = "BatchPending";
  }
}

export const isBatchPending = (e: unknown): boolean =>
  e instanceof Error && e.name === "BatchPending";
