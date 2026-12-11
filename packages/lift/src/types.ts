// Shapes shared across the package.

/** Daily outcome (sales, leads) per market. All series share `dates`. */
export interface Panel {
  dates: string[]; // ISO days, oldest first
  markets: Record<string, number[]>;
}

export interface Design {
  treated: string[];
  controls: string[];
  /** Non-negative weights over controls, fitted on the pre-period. */
  weights: Record<string, number>;
  /** Validation error of the fit: share of the outcome, 0 is perfect. */
  fitError: number;
  /** Correlation of treated and synthetic series on held-out days. */
  heldOutCorrelation: number;
  warnings: string[];
}

export interface Interval {
  low: number;
  high: number;
  level: number;
}
