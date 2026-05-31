import * as fs from 'fs';
import * as path from 'path';
import { detectAndPersist } from '@dislocation/workflows';

/**
 * Smoke test script.
 *
 * Runs the detection pipeline using fixture data, persists reports and writes
 * a ranked list of anomalies to the fixtures/golden folder. Also logs a
 * human‑readable summary to stdout. The smoke run does not require any
 * external services and serves as the minimum demonstration that the
 * application works end‑to‑end.
 */
async function run() {
  const anomalies = await detectAndPersist();
  // Rank anomalies by severity descending.
  const ranked = [...anomalies].sort((a, b) => b.severity - a.severity);
  const goldenDir = path.resolve(__dirname, '../../fixtures/golden');
  if (!fs.existsSync(goldenDir)) {
    fs.mkdirSync(goldenDir, { recursive: true });
  }
  fs.writeFileSync(
    path.join(goldenDir, 'anomalies.json'),
    JSON.stringify(ranked, null, 2),
    'utf8'
  );
  const summary = ranked
    .map(
      a =>
        `${a.pairId} -> severity=${a.severity.toFixed(2)}, classification=${a.classification}, confidence=${a.confidence.toFixed(2)}`
    )
    .join('\n');
  console.log('Smoke run summary:\n' + summary);
}
run().catch(err => {
  console.error(err);
  process.exit(1);
});
