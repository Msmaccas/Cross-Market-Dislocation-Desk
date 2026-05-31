import { InstrumentData, FairnessBand, AgentArtifact } from '@dislocation/core';

/**
 * Compute a fairness band for a pair of instruments.
 *
 * A fairness band attempts to capture the typical ratio between two linked
 * instruments. It is derived from historical price ratios. The tolerance is
 * calculated from the standard deviation of the ratios; a minimum tolerance
 * value is enforced to avoid extreme sensitivity.
 */
export function computeFairnessBand(
  instrumentA: InstrumentData,
  instrumentB: InstrumentData
): { band: FairnessBand; artifact: AgentArtifact } {
  const ratios: number[] = [];
  const len = Math.min(instrumentA.prices.length, instrumentB.prices.length);
  for (let i = 0; i < len; i++) {
    const a = instrumentA.prices[i];
    const b = instrumentB.prices[i];
    if (a && b && b.price !== 0) {
      ratios.push(a.price / b.price);
    }
  }
  // Compute mean and standard deviation of ratios.
  const n = ratios.length;
  let mean = 0;
  for (const r of ratios) mean += r;
  mean = n > 0 ? mean / n : 0;
  let variance = 0;
  for (const r of ratios) variance += Math.pow(r - mean, 2);
  variance = n > 0 ? variance / n : 0;
  const sd = Math.sqrt(variance);
  // Set tolerance based on standard deviation; enforce a minimum tolerance of 1%
  const tolerance = Math.max(0.01, 2 * (mean === 0 ? 0 : sd / mean));
  const band: FairnessBand = {
    baseRatio: mean,
    tolerance,
    lower: mean * (1 - tolerance),
    upper: mean * (1 + tolerance)
  };
  const comments: string[] = [];
  comments.push(
    `Computed fairness band with base ratio ${mean.toFixed(4)} and tolerance ${(tolerance * 100).toFixed(2)}% using ${n} data points.`
  );
  const confidence = n >= 5 ? 1 : n > 0 ? 0.7 : 0.1;
  return {
    band,
    artifact: {
      agent: 'LinkageDefinitionAgent',
      comments,
      confidence
    }
  };
}
