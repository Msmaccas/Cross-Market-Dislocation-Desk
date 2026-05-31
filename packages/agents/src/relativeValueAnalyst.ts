import { InstrumentData, FairnessBand, AgentArtifact } from '@dislocation/core';

/**
 * Evaluate the current relative value of two instruments versus a fairness band.
 *
 * This agent computes the latest ratio and compares it to the fairness band. It
 * returns a severity score and an indication whether the deviation exceeds the
 * tolerance. The result is purely numerical; classification happens in the
 * sceptic agent.
 */
export function analyseRelativeValue(
  instrumentA: InstrumentData,
  instrumentB: InstrumentData,
  band: FairnessBand
): { metric: number; threshold: number; severity: number; artifact: AgentArtifact } {
  const latestIndex = Math.min(
    instrumentA.prices.length,
    instrumentB.prices.length
  ) - 1;
  const priceA = instrumentA.prices[latestIndex];
  const priceB = instrumentB.prices[latestIndex];
  let ratio = 0;
  const comments: string[] = [];
  if (priceA && priceB && priceB.price !== 0) {
    ratio = priceA.price / priceB.price;
    comments.push(`Latest price ratio (A/B) is ${ratio.toFixed(4)}.`);
  } else {
    comments.push('Could not compute latest price ratio due to missing data.');
  }
  const metric = ratio - band.baseRatio;
  const threshold = band.baseRatio * band.tolerance;
  const severity = threshold !== 0 ? Math.abs(metric) / Math.abs(threshold) : 0;
  comments.push(
    `Deviation from base ratio is ${metric.toFixed(4)} with threshold ±${threshold.toFixed(4)}; severity ${severity.toFixed(2)}.`
  );
  const confidence = 1;
  return {
    metric,
    threshold,
    severity,
    artifact: {
      agent: 'RelativeValueAnalyst',
      comments,
      confidence
    }
  };
}
