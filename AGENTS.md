# Agents and Operational Rules

The Cross‑Market Dislocation Desk uses a **multi‑agent workflow** to analyse linked instruments.  Each agent has a narrow focus and returns a typed artefact containing comments, confidence and, where appropriate, next actions.  Agents do not mutate shared state; instead they produce evidence that is synthesised by a sceptic.  The following sections describe each agent and define run, build, verify and done criteria.

## Agent roles

| Agent | Purpose | Key Outputs |
| --- | --- | --- |
| **LinkageDefinitionAgent** | Derives a fairness band (central ratio and tolerance) from historical price ratios.  Enforces a minimum tolerance to avoid spurious flags when the ratio is stable. | `FairnessBand` with `baseRatio`, `tolerance`, `lower` and `upper`; artefact comments describing the number of data points and computed statistics. |
| **MarketStructureAnalyst** | Assesses liquidity and volume asymmetry.  Flags microstructure issues when one instrument trades with significantly higher average volume or if volume data is missing. | Boolean `microstructureFlag`; artefact with comments and next action suggesting manual review if flagged. |
| **TimeZoneStalenessAnalyst** | Checks for time‑zone mismatches and stale prints.  If the last update times differ by more than six hours, the instruments are deemed incomparable. | Boolean `staleFlag`; artefact with comments and suggested action to wait for fresh prints. |
| **RelativeValueAnalyst** | Calculates the latest ratio and compares it to the fairness band.  Produces a numeric deviation (`metric`), threshold and severity. | Numbers `metric`, `threshold`, `severity`; artefact describing the computed ratio and deviation. |
| **Sceptic** | Combines artefacts from the previous agents to assign an `AnomalyClassification` (`REAL`, `MICROSTRUCTURE`, `INCOMPARABLE`).  Confidence is computed by multiplying individual agent confidences. | Classification and final confidence; comments summarising the reasoning. |
| **Synthesis** (workflow component) | Orchestrates the agents for a pair, collects their artefacts and assembles a final `Anomaly` record.  Writes a run manifest for each execution. | `Anomaly` with id, pairId, classification, severity, metric, threshold, evidence list, confidence, state and timestamp; aggregated artefact log. |

## Operational rules

1. **Explicit interfaces** – Each agent operates on immutable inputs and returns a structured object.  Agents must not have side effects or reference global state.
2. **Confidence propagation** – Agents assign a confidence between 0 and 1.  The sceptic multiplies confidences to produce a conservative final confidence.  When an upstream agent flags staleness or microstructure issues, the resulting classification downgrades accordingly.
3. **Missing and hostile data** – The `data` module validates every fixture.  Malformed files, missing fields or invalid values cause the provider to return `LOW_CONFIDENCE` and `data: null`.  Agents receiving `null` data should not run; instead, the workflow marks the pair as `INCOMPARABLE` and records the warnings as evidence.
4. **Manual review triggers** – When `microstructureFlag` or `staleFlag` is true, the corresponding artefact includes a `nextAction` suggesting manual review or waiting for fresh data.  The sceptic uses these flags to classify the anomaly accordingly.
5. **Evidence ledger** – All comments from agents are appended to the anomaly’s `evidence` list.  This ledger should be retained across runs to build a memory of how dislocations resolved.  Currently the evidence is written to JSON files; a future ledger service could maintain this history over time.

## Run/Build/Verify/Done criteria

### Run criteria

* A **run** is invoked via the `detectAndPersist()` workflow or by the server/API endpoints.  The run is considered started when `detectAll()` iterates over the list of available pairs.
* Each pair is processed exactly once per run.  Hostile pairs (names beginning with `hostile`) are excluded from automatic runs.
* A run produces a **run manifest** JSON file containing the timestamp, number of anomalies, and summary of each anomaly’s id, classification, severity and confidence.

### Build criteria

* All packages must compile with `npm run build` without TypeScript errors.  The build uses project references and outputs compiled JavaScript into `dist/` directories that are not committed to the repository.
* `scripts/check-repo-hygiene.ts` must pass, ensuring no compiled artefacts are checked in.
* The root `package-lock.json` is kept in sync with `package.json` such that `npm ci` installs exact versions used in CI.

### Verify criteria

* `npm test` executes the tests in `scripts/src/run-tests.ts`, which confirm:
  * All configured fixture pairs produce anomalies with valid severities, classifications and confidence scores.
  * Hostile fixture identifiers return `LOW_CONFIDENCE` results with null data and at least one warning.
  * Unknown pair identifiers return `NOT_AVAILABLE` state.
* The smoke test script writes a golden anomalies file and logs a human‑readable summary.  A human can verify that the ranking and classifications align with expectations.
* Running `npm start` followed by a GET request to `/api/anomalies` returns an array of anomalies.  Requesting `/dashboard` in a browser displays a table with severity and confidence; clicking a row shows the detail page.

### Done criteria

* The monorepo can be cloned and built from a clean state using the sequence described in the README.  All steps (`npm ci`, `npm run build`, `npm test`, `npm run smoke`, `npm start`) succeed without errors.
* The dashboard displays at least one anomaly derived from the provided fixture data.  The detail page includes a list of evidence comments.  Hostile inputs do not crash the server.
* Run manifests and anomaly snapshots are written to `reports/` after each detection run, enabling future comparison and audit.
* The repository contains no forbidden artefacts (compiled JS, `.d.ts`, `.tsbuildinfo`, `dist/` directories).  CI enforces this via `npm run check-repo-hygiene`.
