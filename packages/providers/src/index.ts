import {
  ProviderResult,
  InstrumentData
} from '@dislocation/core';
import { loadPair, listPairs } from '@dislocation/data';

/**
 * Retrieve the instrument data for the given pair identifier.
 *
 * In a real system this provider would fetch data from APIs or databases. For the
 * demo application it simply delegates to the fixture loader. The result is
 * wrapped in a Promise to preserve the asynchronous contract.
 */
export async function getPairData(
  pairId: string
): Promise<ProviderResult<{ instrumentA: InstrumentData; instrumentB: InstrumentData }>> {
  return loadPair(pairId);
}

/**
 * List all pairs available via the provider.
 */
export function availablePairs(): string[] {
  return listPairs();
}
