/**
 * Core types and enums for the cross‑market dislocation desk.
 *
 * The core package defines the primitive states, provider result wrappers and
 * domain entities that are used throughout the system. All other packages
 * import these definitions to ensure type safety and explicit state handling.
 */

export enum DataState {
  /**
   * The state of the data could not be determined.
   */
  UNKNOWN = "UNKNOWN",
  /**
   * The data was not available from the provider.
   */
  NOT_AVAILABLE = "NOT_AVAILABLE",
  /**
   * The data was available but has low confidence (e.g. stale or partial).
   */
  LOW_CONFIDENCE = "LOW_CONFIDENCE",
  /**
   * The data requires manual review due to conflicting information.
   */
  MANUAL_REVIEW = "MANUAL_REVIEW",
  /**
   * The data is present and appears reliable.
   */
  OK = "OK"
}

/** Generic wrapper for provider results.
 * Each provider must return a ProviderResult to capture metadata about the
 * source, timestamps, confidence and any warnings.
 */
export interface ProviderResult<T> {
  /** The payload returned by the provider, or null when unavailable. */
  data: T | null;
  /** Human‑readable identifier of the data source (e.g. filename, API name). */
  source: string;
  /** Timestamp from the provider (e.g. when the data was generated). */
  providerTimestamp: string;
  /** Timestamp when the data was received by the system. */
  receivedTimestamp: string;
  /** Confidence score between 0 and 1 representing belief in the data quality. */
  confidence: number;
  /** High‑level state classification. */
  state: DataState;
  /** Any warnings generated during ingestion. */
  warnings: string[];
  /** Schema version for forwards‑compatibility. */
  schemaVersion: string;
  /** Optional explanation when data is missing. */
  missingReason?: string;
}

/** A single price point for an instrument. */
export interface PricePoint {
  timestamp: string;
  price: number;
  /** Optional trade volume. */
  volume?: number;
}

/** Time series for an instrument. */
export interface InstrumentData {
  symbol: string;
  prices: PricePoint[];
  /** Timestamp of the last update as reported by the provider. */
  lastUpdate: string;
}

/** Fairness band definition for a relationship. */
export interface FairnessBand {
  /** Central value of the ratio of instrument A to instrument B. */
  baseRatio: number;
  /** Tolerance as a fraction of baseRatio. */
  tolerance: number;
  /** Lower bound of the acceptable ratio interval. */
  lower: number;
  /** Upper bound of the acceptable ratio interval. */
  upper: number;
}

/** Relationship definition between two instruments. */
export interface RelationshipDefinition {
  /** Identifier of the pair (e.g. dual_listing). */
  pairId: string;
  /** Symbol or identifier of instrument A. */
  instrumentA: string;
  /** Symbol or identifier of instrument B. */
  instrumentB: string;
  /** Fairness band describing expected ratio behaviour. */
  fairnessBand: FairnessBand;
}

/** Classification of an anomaly. */
export type AnomalyClassification = 'REAL' | 'MICROSTRUCTURE' | 'INCOMPARABLE';

/** An anomaly detected between two linked instruments. */
export interface Anomaly {
  /** Unique identifier for the anomaly (may be composed of pairId and timestamp). */
  id: string;
  pairId: string;
  classification: AnomalyClassification;
  /** Severity on a 0–1 scale where 1 indicates extreme deviation. */
  severity: number;
  /** Current ratio or metric observed. */
  metric: number;
  /** The fairness threshold used to flag the anomaly. */
  threshold: number;
  /** List of textual evidence and reasoning steps. */
  evidence: string[];
  /** Confidence score of the anomaly classification. */
  confidence: number;
  /** State capturing data availability and quality. */
  state: DataState;
  /** Timestamp when the anomaly was observed. */
  timestamp: string;
}

/** Generic agent artifact capturing the output of an analysis step. */
export interface AgentArtifact {
  /** Name of the agent producing the artifact. */
  agent: string;
  /** Free‑form comments explaining the agent's logic. */
  comments: string[];
  /** Confidence assigned by the agent. */
  confidence: number;
  /** Suggestion for the next manual action, if any. */
  nextAction?: string;
}
