import { Anomaly } from '@dislocation/core';

/**
 * Render an HTML dashboard listing anomalies.
 *
 * This function returns a simple HTML page with a table of anomalies. Links to
 * detailed pages use the anomaly id, which a caller should map to routes.
 */
export function renderDashboard(anomalies: Anomaly[]): string {
  const rows = anomalies
    .map(
      a =>
        `<tr><td>${a.pairId}</td><td>${a.classification}</td><td>${a.severity.toFixed(
          2
        )}</td><td>${a.confidence.toFixed(2)}</td><td><a href="/dashboard/${a.id}">View</a></td></tr>`
    )
    .join('\n');
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Dislocation Desk Dashboard</title>
    <style>
      body { font-family: sans-serif; margin: 2em; }
      table { border-collapse: collapse; width: 100%; }
      th, td { border: 1px solid #ccc; padding: 0.5em; text-align: left; }
      th { background: #f0f0f0; }
    </style>
  </head>
  <body>
    <h1>Dislocation Desk Dashboard</h1>
    <table>
      <thead>
        <tr><th>Pair</th><th>Classification</th><th>Severity</th><th>Confidence</th><th>Details</th></tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
  </body>
</html>`;
}

/**
 * Render an HTML detail page for a single anomaly.
 */
export function renderAnomalyDetail(anomaly: Anomaly): string {
  const evidenceList = anomaly.evidence.map((item: string) => `<li>${item}</li>`).join('\n');
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Dislocation Detail ${anomaly.id}</title>
    <style>
      body { font-family: sans-serif; margin: 2em; }
    </style>
  </head>
  <body>
    <h1>Dislocation detail for ${anomaly.pairId}</h1>
    <p><strong>ID:</strong> ${anomaly.id}</p>
    <p><strong>Classification:</strong> ${anomaly.classification}</p>
    <p><strong>Severity:</strong> ${anomaly.severity.toFixed(2)}</p>
    <p><strong>Confidence:</strong> ${anomaly.confidence.toFixed(2)}</p>
    <p><strong>Metric:</strong> ${anomaly.metric.toFixed(4)}</p>
    <p><strong>Threshold:</strong> ±${anomaly.threshold.toFixed(4)}</p>
    <p><strong>Evidence:</strong></p>
    <ul>
      ${evidenceList}
    </ul>
    <p><a href="/dashboard">Back to dashboard</a></p>
  </body>
</html>`;
}
