import { detectAndPersist } from '@dislocation/workflows';

/**
 * Start the periodic worker to refresh dislocation detections.
 *
 * The interval can be configured via the REFRESH_INTERVAL_MS environment
 * variable. By default it runs every five minutes. Each run writes a new
 * manifest and updates the latest anomaly snapshot.
 */
export function startWorker() {
  const intervalMs = Number(process.env.REFRESH_INTERVAL_MS) || 5 * 60 * 1000;
  async function run() {
    try {
      await detectAndPersist();
    } catch (err) {
      console.error('Worker run failed:', err);
    }
  }
  // Run immediately then schedule.
  run();
  const timer = setInterval(run, intervalMs);
  return () => clearInterval(timer);
}

// If executed directly, start the worker.
if (require.main === module) {
  startWorker();
}
