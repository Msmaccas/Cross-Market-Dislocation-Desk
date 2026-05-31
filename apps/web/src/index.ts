import { createServer } from '@dislocation/server';
import { startWorker } from '@dislocation/worker';

/**
 * Bootstraps the web application by starting both the API/UI server and the
 * background worker. The server listens on the port specified by the PORT
 * environment variable or defaults to 3000. The worker refreshes anomaly
 * detection at regular intervals. Both components share the same in-memory
 * environment via the reports folder.
 */
export function startApp() {
  const port = Number(process.env.PORT) || 3000;
  createServer(port);
  startWorker();
}

// When executed directly, start the application.
if (require.main === module) {
  startApp();
}
