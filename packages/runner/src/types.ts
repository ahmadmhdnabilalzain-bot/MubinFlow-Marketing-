// The seam: what a model session is asked, what it may report, and
// what the caller's sink receives. Nothing here names a vendor.

/** One thing the sink is told, in order. Nothing carries a secret. */
export type RunEvent =
  | { kind: "start"; at: string; system: string; task: string;
    model: string; tools: string[]; skills: string[];
    limits: RunLimits }
  | { kind: "message"; at: string; role: "assistant" | "system";
    text: string }
  /** The money spent so far, written while the run goes on. */
  | { kind: "turn"; at: string; turns: number; usage: RunUsage;
    costMicros: number; client: string; task: string;
    /** When this attempt at the task began: its own key. */
    began: string }
  | { kind: "tool"; at: string; id: number; name: string; input: unknown;
    answer: string; accepted: boolean; refusal?: string; ms: number;
    images: string[]; packFile?: string }
  | { kind: "end"; at: string; state: "done" | "failed" | "cancelled";
    reason: string; turns: number; usage: RunUsage; costMicros: number;
    /** Tokens read from the prompt cache, and written to it, over the
     * run: the proof that the stable prefix is reused (usage.cachedTokens
     * is the same read figure). */
    cacheReadTokens: number; cacheWriteTokens: number;
    /** What the run was expected to cost, and, when it cost over half
     * more, why (LEDGER 4ui): nothing stops the run on its cost. */
    expectedCostMicros?: number; costFlag?: string;
    /** The expected turns or seconds the run went past. */
    long?: string;
    /** The run went through the batch endpoint, at its half price
     * (LEDGER 4ma): the cost line says so. */
    batch?: true;
    packFilesRead: string[]; knowledgeHits: string[];
    /** The sections the run's searches returned (4vc). */
    knowledgeSections?: { id: string; sha: string }[];
    /** Whether the searches were reranked; the warning when not. */
    knowledgeRerank?: { used: boolean; warning?: string };
    knowledgeDense?: { used: boolean; warning?: string };
    seconds: number };

/** Where a run is recorded. The runner writes no file itself. */
export type RunSink = { event(e: RunEvent): void | Promise<void> };

/** The caller's limits for one run; a run past the turns or the time
 * ends as failed. `maxCostMicros` is not a limit (LEDGER 4ui): no money
 * cap stops a Claude run; it is the cost the run is expected to have,
 * and a run over it by half is flagged in its end record. */
export type RunLimits = {
  maxTurns: number; maxSeconds: number; maxCostMicros: number;
};

export type RunUsage = {
  inputTokens: number; outputTokens: number; cachedTokens: number;
  /** What this run wrote to the prompt cache (counted in inputTokens). */
  cacheWriteTokens?: number;
};

/** One tool the model may call: its name, words and input schema. */
export type SessionTool = {
  name: string; description: string; inputSchema: Record<string, unknown>;
};

/** What a tool answers to the model: text, and pictures by path. */
export type ToolReply = {
  text: string; images: { path: string; mediaType: string }[];
};

/** What the session reports as it goes. */
export type SessionEvent =
  | { kind: "message"; text: string }
  | { kind: "turn"; turns: number; usage: RunUsage; costMicros: number }
  | { kind: "init"; text: string }
  /** A look at work a provider holds: the run is alive, nothing said. */
  | { kind: "waiting" }
  | { kind: "unreached"; name: string; input: unknown; answer: string }
  | { kind: "native"; name: "web_search" | "web_fetch"; input: unknown;
    answer: string };

/** What the runner gives a session. `dispatch` is the only way a
 * model's tool call reaches anything: it refuses what is not listed. */
export type SessionRequest = {
  system: string; first: string; model: string;
  /** Pictures that ride in the first message, after the system text
   * (the cache boundary): what a seat that judges a visual must see. */
  firstImages?: ToolReply["images"];
  tools: SessionTool[]; native: ("web_search" | "web_fetch")[];
  limits: RunLimits; signal: AbortSignal;
  /** A step with no live answer to wait for, and a single request:
   * the session may send it through the batch endpoint (LEDGER 4ma). */
  batch?: true;
  /** The run, the same after a restart: a sent batch is kept by it. */
  runKey?: string;
  dispatch(name: string, input: unknown): Promise<ToolReply>;
  emit(e: SessionEvent): void;
  /** Called once when the answer begins (the cache can then be read). */
  started?: () => void;
};

/** How a session ended. */
export type SessionEnd = {
  reason: "finished" | "aborted" | "error";
  turns: number; usage: RunUsage; costMicros: number; error?: string;
  /** Tokens written to the prompt cache, where the session knows. */
  cacheWriteTokens?: number;
  /** The session sent the run through the batch endpoint. */
  batch?: true;
  /** Called once this end is recorded: what was kept for a restart is
   * forgotten. */
  recorded?: () => Promise<void>;
};

/** The model session, behind one small interface. */
export type ModelSession = { run(r: SessionRequest): Promise<SessionEnd> };
