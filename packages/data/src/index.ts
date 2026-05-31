import fs from 'fs';
import path from 'path';
import {
  DataState,
  ProviderResult,
  InstrumentData
} from '@dislocation/core';

/**
 * Mapping from pair identifiers to fixture filenames.
 * New pairs can be added here without touching the provider logic.
 */
const pairToFile: Record<string, string> = {
  dual_listing: 'dual_listing.json',
  etf_leader: 'etf_leader.json',
  basis_distortion: 'basis_distortion.json',
  /**
   * Hostile fixtures deliberately contain malformed or missing data to
   * exercise the system's hostile input handling. They are not intended
   * for normal production use but allow tests to verify graceful
   * degradation. See fixtures/hostile for details.
   */
  hostile_invalid: 'hostile_invalid.json',
  hostile_missing: 'hostile_missing.json',
  hostile_bad_data: 'hostile_bad_data.json'
};

/** Load instrument data for a given pair from the fixtures folder.
 * Returns a ProviderResult containing the parsed instruments or an error state.
 */
export function loadPair(
  pairId: string
): ProviderResult<{ instrumentA: InstrumentData; instrumentB: InstrumentData }> {
  const filename = pairToFile[pairId];
  const now = new Date().toISOString();
  if (!filename) {
    return {
      data: null,
      source: pairId,
      providerTimestamp: now,
      receivedTimestamp: now,
      confidence: 0,
      state: DataState.NOT_AVAILABLE,
      warnings: [`Unknown pairId: ${pairId}`],
      schemaVersion: '1'
    };
  }
  try {
    // Resolve the path relative to the project root rather than the compiled file
    // location. When bundled into dist, __dirname points into dist/node_modules/@dislocation/data,
    // which does not contain the fixtures directory. Using process.cwd() (the project
    // root during runtime) ensures we can reliably locate fixtures/raw and
    // fixtures/hostile. See README for details.
    const baseDir = filename.startsWith('hostile') ? path.resolve(process.cwd(), 'fixtures', 'hostile') : path.resolve(process.cwd(), 'fixtures', 'raw');
    const filePath = path.resolve(baseDir, filename);
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Parsed fixture is not an object');
    }
    const { instrumentA, instrumentB } = parsed;
    // Basic validation to ensure fields exist and contain non‑empty price series.
    function validateInstrument(inst: any, label: string) {
      if (!inst || typeof inst !== 'object') {
        throw new Error(`Missing instrument data for ${label}`);
      }
      if (!Array.isArray(inst.prices) || inst.prices.length === 0) {
        throw new Error(`Empty or missing price series for ${label}`);
      }
      // Check each price point for validity.
      for (const p of inst.prices) {
        if (typeof p.price !== 'number' || isNaN(p.price) || p.price <= 0) {
          throw new Error(`Invalid price value in ${label}`);
        }
        if (p.volume !== undefined && (typeof p.volume !== 'number' || isNaN(p.volume) || p.volume < 0)) {
          throw new Error(`Invalid volume value in ${label}`);
        }
        // Validate timestamp
        if (!p.timestamp || isNaN(new Date(p.timestamp).getTime())) {
          throw new Error(`Invalid timestamp in ${label}`);
        }
      }
      if (!inst.lastUpdate || isNaN(new Date(inst.lastUpdate).getTime())) {
        throw new Error(`Invalid lastUpdate in ${label}`);
      }
    }
    validateInstrument(instrumentA, 'instrumentA');
    validateInstrument(instrumentB, 'instrumentB');
    return {
      data: {
        instrumentA: instrumentA as InstrumentData,
        instrumentB: instrumentB as InstrumentData
      },
      source: filename,
      providerTimestamp: parsed.timestamp || now,
      receivedTimestamp: now,
      confidence: 1,
      state: DataState.OK,
      warnings: [],
      schemaVersion: '1'
    };
  } catch (err: any) {
    return {
      data: null,
      source: filename,
      providerTimestamp: now,
      receivedTimestamp: now,
      confidence: 0,
      state: DataState.LOW_CONFIDENCE,
      warnings: [String(err.message)],
      schemaVersion: '1',
      missingReason: 'Failed to parse fixture'
    };
  }
}

/** List available pairs configured in the fixtures mapping. */
export function listPairs(): string[] {
  // Exclude any pairs prefixed with "hostile" from normal detection. Hostile
  // fixtures are available for testing but are not considered part of the
  // standard universe.
  return Object.keys(pairToFile).filter(key => !key.startsWith('hostile'));
}
