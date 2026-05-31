# Demo Guide

This guide shows how to run the Cross‑Market Dislocation Desk from a clean state, generate a ranked list of anomalies using fixture data, and explore the results via the web dashboard and API.

## 1. Preparation

Ensure you have Node.js (LTS version) and npm installed.  Clone this repository, then run the following commands from the project root:

```bash
# Remove existing modules and artefacts
rm -rf node_modules dist .tsbuildinfo packages/*/dist packages/*/*.tsbuildinfo fixtures/golden reports

# Install dependencies from the lockfile
npm ci

# Compile all packages and scripts
npm run build

# Run the test harness
npm test

# Generate anomaly reports and golden outputs
npm run smoke

# Start the web server and background worker
npm start
```

The smoke script writes run manifests and anomaly snapshots to the `reports/` directory and a ranked list of anomalies to `fixtures/golden/anomalies.json`.  You can open this JSON file to see the severity and confidence of each synthetic dislocation.

## 2. Exploring the dashboard

After running `npm start`, open your browser to `http://localhost:3000/dashboard`.  You will see a table similar to the following:

| Pair | Classification | Severity | Confidence | Details |
| --- | --- | --- | --- | --- |
| dual_listing | REAL | 1.20 | 0.63 | View |
| etf_leader | MICROSTRUCTURE | 0.45 | 0.42 | View |
| basis_distortion | INCOMPARABLE | 0.00 | 0.50 | View |

Clicking the **View** link opens a detail page showing the anomaly’s id, classification, severity, confidence, metric, threshold and an unordered list of evidence comments aggregated from all agents.  These comments explain why the fairness band was chosen, whether volume asymmetry or staleness was detected, and how the sceptic arrived at the classification.

## 3. API usage

The API returns JSON.  You can query it with `curl` or any HTTP client:

```bash
# List all anomalies
curl -s http://localhost:3000/api/anomalies | jq

# Fetch a single anomaly by id (replace with actual id)
curl -s http://localhost:3000/api/anomalies/dual_listing-2026-05-31T12-00-00Z | jq
```

Each anomaly includes a unique `id` that encodes the pair and timestamp.  Note that results are recomputed on each request, so the `id` will differ across runs.

## 4. Inspecting run manifests

Every invocation of `detectAndPersist()` (triggered by the worker or by `npm run smoke`) writes a run manifest to the `reports/` directory.  A manifest file looks like this:

```json
{
  "timestamp": "2026-05-31T12-34-56-789Z",
  "pairCount": 3,
  "anomalies": [
    { "id": "dual_listing-2026-05-31T12-34-56-789Z", "classification": "REAL", "severity": 1.2, "confidence": 0.63 },
    { "id": "etf_leader-2026-05-31T12-34-56-789Z", "classification": "MICROSTRUCTURE", "severity": 0.45, "confidence": 0.42 },
    { "id": "basis_distortion-2026-05-31T12-34-56-789Z", "classification": "INCOMPARABLE", "severity": 0.0, "confidence": 0.50 }
  ]
}
```

The latest anomalies snapshot is also written to `reports/latest.json`.  A production deployment would persist this data to a database or ledger service.

## 5. Extending the demo

The fixture files under `fixtures/raw/` can be modified or replaced with your own synthetic scenarios.  You can also create additional hostile fixtures in `fixtures/hostile/` and refer to them by id when calling the `data` module to test error handling.  To add new normal pairs, update the `pairToFile` mapping in `packages/data/src/index.ts` and provide the corresponding fixture.

The monorepo is designed to be extensible: new providers, agents or workflows can be added as separate packages under `packages/` without breaking existing code.  See `AGENTS.md` and `PRODUCT.md` for more details.
