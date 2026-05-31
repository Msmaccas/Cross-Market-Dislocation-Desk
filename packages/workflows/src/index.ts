import fs from 'fs';
import path from 'path';
import { availablePairs, getPairData } from '@dislocation/providers';
import { analysePair } from '@dislocation/agents';
import { Anomaly } from '@dislocation/core';

/**
 * Detect dislocations across all available pairs.
 *
 * Returns an array of anomalies. Even if no dislocation is found for a pair
 * (severity below threshold), an entry is still included with its severity
 * and classification (which may be REAL with low severity).
 */
export async function detectAll(): Promise<Anomaly[]> {
  const pairs = availablePairs();
  const results: Anomaly[] = [];
  for (const pairId of pairs) {
    const providerResult = await getPairData(pairId);
    if (!providerResult.data) {
      // Skip pairs with missing data but record an anomaly with NOT_AVAILABLE state.
      results.push({
        id: `${pairId}-${Date.now()}`,
        pairId,
        classification: 'INCOMPARABLE',
        severity: 0,
        metric: 0,
        threshold: 0,
        evidence: providerResult.warnings,
        confidence: providerResult.confidence,
        state: providerResult.state,
        timestamp: new Date().toISOString()
      });
      continue;
    }
    const { instrumentA, instrumentB } = providerResult.data;
    const { anomaly } = analysePair(pairId, instrumentA, instrumentB);
    results.push(anomaly);
  }
  return results;
}

/**
 * Run detection and persist results to the reports directory.
 *
 * The function writes a run manifest summarising the execution and a per‑run
 * anomalies file. It also writes a current snapshot to `reports/latest.json`.
 */
export async function detectAndPersist(): Promise<Anomaly[]> {
  const anomalies = await detectAll();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const reportsDir = path.resolve(__dirname, '../../../reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
  const manifest = {
    timestamp,
    pairCount: anomalies.length,
    anomalies: anomalies.map(a => ({ id: a.id, classification: a.classification, severity: a.severity, confidence: a.confidence }))
  };
  fs.writeFileSync(path.join(reportsDir, `run-manifest-${timestamp}.json`), JSON.stringify(manifest, null, 2), 'utf8');
  fs.writeFileSync(path.join(reportsDir, `anomalies-${timestamp}.json`), JSON.stringify(anomalies, null, 2), 'utf8');
  fs.writeFileSync(path.join(reportsDir, 'latest.json'), JSON.stringify(anomalies, null, 2), 'utf8');
  return anomalies;
}
