# Cross‑Market Dislocation Desk

The **Cross‑Market Dislocation Desk** is a modular research tool designed to continuously monitor pairs of linked financial instruments and surface interesting deviations in their normal relationships.  Unlike general trading engines or quant workspaces that focus on order execution or backtesting, this desk emphasises **structure‑aware explanation, degradable honesty, and continuous memory of how dislocations resolve**.  It is intended for professional researchers, analysts, and sophisticated investors who need transparent insight into cross‑market anomalies without automated order routing.

## Why this exists

Modern platforms such as QuantConnect, CCXT, OpenBB Workspace and Alpaca’s AI trading surfaces already offer multi‑asset trading engines and AI‑assisted research pipelines【936138682425552†L135-L141】【95491351168708†L20-L29】.  They provide unified APIs, research‑to‑live parity, or natural‑language brokerage interfaces【476692937415249†L107-L127】.  However, none delivers a dedicated **private dislocation desk** that continuously pairs ADRs versus their local listings, sector ETFs versus their leading constituents, or futures versus cash indices, understands staleness and microstructure, and builds a ledger of how each anomaly resolved.  This tool fills that niche by focusing on **linked instrument relationships**, **time‑zone and liquidity mismatches**, and **explanatory artefacts** rather than raw trading signals.

## Features

* **Multi‑agent analysis** – A pipeline of agents (linkage definition, market structure, staleness, relative value, sceptic and synthesis) independently examine fairness bands, volume asymmetry, time‑zone mismatches and relative deviations.  Each produces a typed artefact with comments, confidence and optional next actions.
* **Explicit states** – All providers and agents return structured results with confidence scores and states (`UNKNOWN`, `NOT_AVAILABLE`, `LOW_CONFIDENCE`, `MANUAL_REVIEW`, `OK`).  Missing or hostile data downgrades confidence rather than causing silent failures.
* **Hostile input handling** – Fixtures include malformed JSON, missing fields and negative or zero prices.  The data loader validates every price point, timestamp and last update, returning `LOW_CONFIDENCE` with warnings when anomalies in the input itself are detected.
* **Fixture‑based demo** – The first release includes three families of dislocations: a dual‑listed stock vs its ADR, a sector ETF vs its leader stock, and a futures vs cash basis distortion.  Synthetic hostile files allow tests of the error paths.
* **Self‑contained monorepo** – Implemented in a strict TypeScript monorepo with packages for core types, data ingestion, providers, agents, workflows, reports, server, worker and a simple web app.  The build process uses TypeScript project references and outputs compiled code to `dist/` directories; no compiled files are committed.
* **API and web UI** – An HTTP server exposes JSON endpoints under `/api/anomalies` and `/api/anomalies/:id` and simple HTML dashboards at `/dashboard` and `/dashboard/:id`.  The background worker refreshes detections on a configurable interval and writes run manifests to the `reports/` directory.

## Quick start

```bash
# Clean state build and demo run
rm -rf node_modules dist .tsbuildinfo packages/*/dist packages/*/*.tsbuildinfo fixtures/golden reports
npm ci
npm run build      # compile all packages and scripts
npm test           # run unit tests
npm run smoke      # generate a ranked anomaly list and write golden fixtures
npm start          # start the HTTP server on port 3000

# In another terminal, open the dashboard
open http://localhost:3000/dashboard
```

### CLI & scripts

- `npm run build` – compile all TypeScript projects into `dist/` folders.
- `npm test` – execute the minimal test harness in `scripts/src/run-tests.ts` which validates basic invariants and hostile input handling.
- `npm run smoke` – run the pipeline on fixture data, persist run manifests under `reports/` and write a ranked list of anomalies to `fixtures/golden/anomalies.json`.
- `npm start` – launch the HTTP server exposing API and dashboard routes.  When used from the web app (`apps/web`), it also starts the background worker.
- `npm run check-repo-hygiene` – scan the repo for unintended committed artefacts (compiled JS, `.d.ts`, `.tsbuildinfo`).  CI executes this to maintain a clean repository.

## Architecture overview

This project uses a **package‑per‑concern** architecture:

| Package          | Responsibility |
| ---------------- | ------------- |
| `core`          | Defines enums (`DataState`), generic `ProviderResult<T>` wrapper, domain entities (price points, fairness bands, anomalies) and base agent artefact types. |
| `data`          | Loads fixture files from `fixtures/raw` or `fixtures/hostile`, validates them and returns `ProviderResult` objects.  Hostile inputs degrade to `LOW_CONFIDENCE`. |
| `providers`     | Asynchronous wrapper over the data module.  In a real deployment this would integrate with external APIs or databases. |
| `agents`        | Implements six agents: *LinkageDefinitionAgent* (fairness band), *MarketStructureAnalyst*, *TimeZoneStalenessAnalyst*, *RelativeValueAnalyst*, *Sceptic* (combines evidence) and *Synthesis* (orchestrates the pipeline). |
| `workflows`     | Coordinates provider calls and agent analysis across all configured pairs.  Writes run manifests and anomaly snapshots into `reports/` for later inspection. |
| `reports`       | Renders simple HTML dashboards and anomaly detail pages. |
| `server`        | Exposes a minimal HTTP API and serves the dashboard.  Detection is run on each request to keep responses fresh. |
| `worker`        | Periodically runs the detection pipeline and persists reports.  Configured via the `REFRESH_INTERVAL_MS` environment variable. |
| `apps/web`      | Bootstraps both the server and worker for a one‑command demo. |
| `scripts`       | Contains build, smoke, test and hygiene scripts compiled into `dist/scripts`. |

The core pipeline operates over **lifecycle entities**: raw input (fixtures), validated input (ProviderResult), rejected input (hostile files), normalised entities (`InstrumentData`), derived metrics (fairness bands, deviations), agent artefacts (per‑agent analysis), workflow artefacts (run manifests), report artefacts (dashboard HTML) and an evidence ledger (anomaly JSON with comments).  Each stage records its timestamp, confidence and state, and missing data produces explicit warnings.

## API reference

The server listens on `PORT` (default 3000) and exposes:

| Endpoint | Method | Description |
| --- | --- | --- |
| `/api/anomalies` | GET | Returns an array of current anomalies detected across all pairs.  The detection pipeline is run at request time. |
| `/api/anomalies/:id` | GET | Returns details for a single anomaly by its identifier.  Returns 404 if not found. |
| `/dashboard` | GET | Renders an HTML dashboard listing anomalies. |
| `/dashboard/:id` | GET | Renders an HTML detail page for the specified anomaly. |

The returned JSON uses the `Anomaly` type defined in `@dislocation/core`.  Each entry includes `id`, `pairId`, `classification`, `severity`, `metric`, `threshold`, `evidence`, `confidence`, `state`, and `timestamp`.

## Limitations & roadmap

- **Fixtures only** – The initial release uses synthetic data.  Integrating real market feeds, corporate actions and holiday calendars would require additional providers.
- **Simplified analytics** – Agents use simple ratio‑based bands and thresholds.  Future work could incorporate state‑space models, machine learning or event calendars.
- **Basic web UI** – The dashboard is minimal.  The product roadmap calls for richer charts, filters, export options and user settings.
- **Persistence** – Run manifests and anomaly snapshots are written to JSON files.  A production deployment should persist to a database or evidence ledger with retention policies.
- **No trading** – This tool is for research and decision support only.  It deliberately omits order routing and does not signal a trade; the user must verify comparability and microstructure before acting.

## Contributing & license

This repository is intended as a demonstration of architecture and software quality for a complex financial research tool.  Issues and pull requests are welcome.  See `AGENTS.md` for operational guidelines and `PRODUCT.md` for product strategy.
