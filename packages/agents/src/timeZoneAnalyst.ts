import { InstrumentData, AgentArtifact } from '@dislocation/core';

/**
 * Analyse time zone mismatches and staleness between two instruments.
 *
 * If the last update times differ significantly, one leg may have stale data,
 * which should reduce confidence in the signal. This agent checks the
 * difference and returns a flag when the delay exceeds a threshold.
 */
export function analyseStaleness(
  instrumentA: InstrumentData,
  instrumentB: InstrumentData
): { staleFlag: boolean; artifact: AgentArtifact } {
  const tsA = new Date(instrumentA.lastUpdate).getTime();
  const tsB = new Date(instrumentB.lastUpdate).getTime();
  const diffMs = Math.abs(tsA - tsB);
  // Consider data stale if last updates differ by more than 6 hours (in ms)
  const thresholdMs = 6 * 60 * 60 * 1000;
  const staleFlag = diffMs > thresholdMs;
  const comments: string[] = [];
  comments.push(
    `Last update difference between instruments is ${(diffMs / 3600000).toFixed(2)} hours.`
  );
  if (staleFlag) {
    comments.push('Detected significant staleness or time‑zone mismatch; data comparability is reduced.');
  }
  const confidence = staleFlag ? 0.5 : 1;
  return {
    staleFlag,
    artifact: {
      agent: 'TimeZoneStalenessAnalyst',
      comments,
      confidence,
      nextAction: staleFlag
        ? 'Deprioritise this signal due to stale data; consider waiting for fresh prints.'
        : undefined
    }
  };
}
