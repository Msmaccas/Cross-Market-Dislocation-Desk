# Product Specification: Cross‑Market Dislocation Desk

## Problem statement

In global markets, the same economic exposure often trades in multiple venues: an American Depositary Receipt (ADR) vs the underlying local share, a sector ETF vs its largest constituents, or a futures contract vs the cash index.  These paired instruments should ordinarily move together within a predictable range, yet real‑world frictions – time‑zone differences, liquidity asymmetry, stale prints, holidays and corporate actions – cause temporary dislocations.  Traders and researchers want to observe and study these anomalies without committing capital automatically.  Existing platforms emphasise order execution or broad analytics【936138682425552†L135-L141】 but do not provide a **continuous, explanation‑driven dislocation desk**.

## Target user

* **Sell‑side analysts** tracking cross‑market arbitrage opportunities.
* **Buy‑side strategists** evaluating ETF replication slippage or index/futures basis behaviour.
* **Academic researchers** studying market microstructure and price discovery.
* **Power users** who require a private tool rather than a public website to monitor sensitive relationships across multiple venues.

## Core promise

The Cross‑Market Dislocation Desk promises to:

1. **Continuously monitor** defined pairs and automatically surface deviations that are interesting rather than random noise.
2. **Understand context** by recognising holidays, liquidity differences, stale prints and corporate actions; degrade confidence when comparability is poor.
3. **Explain rather than just flag** – each detected anomaly comes with a transparent record of how it was derived, which side is leading and what might resolve the dislocation.
4. **Remember history** by storing run manifests and evidence logs so the system can learn how different dislocation classes typically resolve.
5. **Stay modular and extensible** – new providers, agents, workflow steps and asset classes can be added without rewriting the core.

## Scope and release plan

### Release 0.1 (this repository)

* **Instrument families** – Include three fixture‑based families: dual‑listing (ADR vs local share), sector ETF vs leader, and futures vs index basis.  Provide synthetic hostile files for testing error paths.
* **Multi‑agent pipeline** – Implement fairness band computation, market structure analysis, time‑zone staleness analysis, relative value analysis, sceptic classification and synthesis.
* **Persistence** – Write run manifests and anomaly snapshots to JSON files in `reports/` and produce a golden anomaly ranking via `npm run smoke`.
* **Web dashboard & API** – Expose the pipeline through HTTP endpoints and a simple HTML dashboard.  A background worker refreshes results on a schedule.
* **Documentation** – Provide comprehensive README, AGENTS specification, competitor matrix and benchmark ladder research, and this product spec.

### Future releases

* **Real data feeds** – Integrate with multi‑venue data providers (exchange APIs, consolidated tapes) and corporate actions services.  Add holiday calendars and trading hours models.
* **Richer analytics** – Employ statistical filters, regime detection and machine learning to refine fairness bands and classify anomalies.  Incorporate event calendars and macro variables.
* **User‑defined pairs** – Allow users to define arbitrary instrument relationships, configure fairness parameters and set alert thresholds.
* **Storage backend** – Replace JSON file persistence with a proper evidence ledger (e.g., SQL or append‑only log) to support querying historical dislocations.
* **Enterprise integration** – Provide authentication, access controls, multi‑user dashboards and export functionality.  Support container orchestration via Docker and Kubernetes for scalable deployments.

## Competitive landscape & differentiation

Existing trading engines and AI quant workspaces offer powerful tools but focus on order execution, backtesting or broad analytics.  **QuantConnect** emphasises research‑to‑live parity and margin modelling【936138682425552†L135-L141】.  **CCXT** normalises exchange APIs and data for cross‑exchange analytics【95491351168708†L20-L29】.  **OpenBB Workspace** integrates AI agents and data connectors with an enterprise‑grade deployment model【205743012446250†L195-L205】.  **Alpaca’s AI natural‑language brokerage** simplifies order placement with voice or chat commands【476692937415249†L107-L127】.  None of these dedicate a module to continuously analysing pairs of linked instruments, explaining dislocations and learning from their resolution.  The Cross‑Market Dislocation Desk differentiates itself by focusing on **relationship‑aware monitoring** with **explicit confidence management** and **structure‑aware narratives**.

## Pricing concept (hypothetical)

The product could adopt a tiered pricing model:

| Tier | Intended Users | Features | Monthly Price (USD) |
| --- | --- | --- | --- |
| **Free / Demo** | Individuals exploring cross‑market research | Access to dashboard and API with delayed or synthetic data; limited number of pairs; community support | $0 |
| **Professional** | Independent analysts and small funds | Real‑time data feeds (with user‑provided credentials), unlimited pairs, email/webhook alerts, export functionality | $99 |
| **Enterprise** | Institutions with stringent requirements | Dedicated deployments, custom data integrations, role‑based access control, historical evidence ledger, SLA support | Custom |

All tiers enforce that the tool is for research and decision support.  The product does **not** execute trades and must be complemented by existing trading infrastructure.
