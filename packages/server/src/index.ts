import http from 'http';
import url from 'url';
import { detectAll } from '@dislocation/workflows';
import { Anomaly } from '@dislocation/core';
import { renderDashboard, renderAnomalyDetail } from '@dislocation/reports';

/**
 * Create and start the HTTP server.
 *
 * The server exposes a small JSON API and simple HTML pages for the dashboard
 * and detail view. The detection is performed on demand for each request to
 * ensure that the latest data is used. In a production system this would be
 * backed by a cache or database updated by workers.
 */
export function createServer(port: number = Number(process.env.PORT) || 3000) {
  const server = http.createServer(async (req, res) => {
    const parsed = url.parse(req.url || '', true);
    const pathParts = parsed.pathname ? parsed.pathname.split('/').filter(Boolean) : [];
    try {
      if (pathParts[0] === 'api' && pathParts[1] === 'anomalies') {
        // API endpoint
        const anomalies = await detectAll();
        if (pathParts.length === 2) {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(anomalies));
        } else if (pathParts.length === 3) {
          const id = pathParts[2];
          const anomaly = anomalies.find((a: Anomaly) => a.id === id);
          if (!anomaly) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'Not found' }));
            return;
          }
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(anomaly));
        } else {
          res.statusCode = 404;
          res.end('Not found');
        }
        return;
      }
      if (pathParts[0] === 'dashboard') {
        const anomalies = await detectAll();
        if (pathParts.length === 1) {
          // Render overview page
          const html = renderDashboard(anomalies);
          res.setHeader('Content-Type', 'text/html');
          res.end(html);
        } else if (pathParts.length === 2) {
          const id = pathParts[1];
          const anomaly = anomalies.find((a: Anomaly) => a.id === id);
          if (!anomaly) {
            res.statusCode = 404;
            res.end('Anomaly not found');
            return;
          }
          const html = renderAnomalyDetail(anomaly);
          res.setHeader('Content-Type', 'text/html');
          res.end(html);
        } else {
          res.statusCode = 404;
          res.end('Not found');
        }
        return;
      }
      // Root path redirect to dashboard
      if (pathParts.length === 0 || pathParts[0] === '') {
        res.statusCode = 302;
        res.setHeader('Location', '/dashboard');
        res.end();
        return;
      }
      // Unknown path
      res.statusCode = 404;
      res.end('Not found');
    } catch (err: any) {
      res.statusCode = 500;
      res.end(`Server error: ${err.message}`);
    }
  });
  server.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
  return server;
}

// If this module is executed directly, start the server.
if (require.main === module) {
  createServer();
}
