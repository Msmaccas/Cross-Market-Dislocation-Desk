import { InstrumentData, PricePoint, AgentArtifact } from '@dislocation/core';

/**
 * Evaluate liquidity and volume asymmetry between two instruments.
 *
 * If trading volume on one leg is significantly higher than the other, a
 * relative value signal could be distorted by microstructure effects. This
 * agent computes average volumes and warns if the ratio exceeds a threshold.
 */
export function analyseMarketStructure(
  instrumentA: InstrumentData,
  instrumentB: InstrumentData
): { microstructureFlag: boolean; artifact: AgentArtifact } {
  const avgVol = (inst: InstrumentData): number => {
    const vols: number[] = inst.prices
      .map((p: PricePoint) => p.volume ?? 0)
      .filter((v: number) => typeof v === 'number');
    if (vols.length === 0) return 0;
    return vols.reduce((a, b) => a + b, 0) / vols.length;
  };
  const volA = avgVol(instrumentA);
  const volB = avgVol(instrumentB);
  let ratio = 1;
  let microstructureFlag = false;
  const comments: string[] = [];
  if (volA === 0 && volB === 0) {
    comments.push('No volume data available for either instrument.');
    microstructureFlag = true;
  } else if (volB === 0 || volA === 0) {
    comments.push('Volume missing on one instrument; results may be unreliable.');
    microstructureFlag = true;
  } else {
    ratio = volA / volB;
    comments.push(`Average volume ratio (A/B) is ${ratio.toFixed(2)}.`);
    if (ratio > 2 || ratio < 0.5) {
      microstructureFlag = true;
      comments.push('Detected significant volume asymmetry which could indicate microstructure distortions.');
    }
  }
  const confidence = microstructureFlag ? 0.6 : 1;
  return {
    microstructureFlag,
    artifact: {
      agent: 'MarketStructureAnalyst',
      comments,
      confidence,
      nextAction: microstructureFlag
        ? 'Consider ignoring this anomaly or reducing confidence due to volume asymmetry.'
        : undefined
    }
  };
}
