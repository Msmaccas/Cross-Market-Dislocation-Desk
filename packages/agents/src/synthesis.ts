import {
  Anomaly,
  DataState,
  InstrumentData,
  FairnessBand
} from '@dislocation/core';
import { computeFairnessBand } from './linkageDefinition';
import { analyseMarketStructure } from './marketStructureAnalyst';
import { analyseStaleness } from './timeZoneAnalyst';
import { analyseRelativeValue } from './relativeValueAnalyst';
import { sceptic } from './sceptic';

/**
 * Orchestrate the multi‑agent analysis for a pair of instruments.
 *
 * Returns a detected anomaly (or normal case) and a log of all agent
 * artifacts. Consumers can inspect the evidence log for detailed reasoning.
 */
export function analysePair(
  pairId: string,
  instrumentA: InstrumentData,
  instrumentB: InstrumentData
): { anomaly: Anomaly; artifacts: any[] } {
  const artifacts: any[] = [];
  // Linkage definition
  const { band, artifact: linkageArtifact } = computeFairnessBand(instrumentA, instrumentB);
  artifacts.push(linkageArtifact);
  // Market structure
  const market = analyseMarketStructure(instrumentA, instrumentB);
  artifacts.push(market.artifact);
  // Staleness/time zone
  const stale = analyseStaleness(instrumentA, instrumentB);
  artifacts.push(stale.artifact);
  // Relative value
  const rel = analyseRelativeValue(instrumentA, instrumentB, band);
  artifacts.push(rel.artifact);
  // Sceptic and classification
  const scepticResult = sceptic(linkageArtifact, market, stale, rel);
  artifacts.push({
    agent: 'Sceptic',
    comments: scepticResult.comments,
    confidence: scepticResult.confidence
  });
  // Compose final anomaly
  const now = new Date().toISOString();
  const id = `${pairId}-${now}`;
  const anomaly: Anomaly = {
    id,
    pairId,
    classification: scepticResult.classification,
    severity: rel.severity,
    metric: rel.metric,
    threshold: rel.threshold,
    evidence: artifacts.flatMap(a => a.comments || []),
    confidence: scepticResult.confidence,
    state: DataState.OK,
    timestamp: now
  };
  return { anomaly, artifacts };
}
