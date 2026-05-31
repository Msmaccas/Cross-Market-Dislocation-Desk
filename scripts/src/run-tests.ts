import * as assert from 'assert';
import { detectAll } from '@dislocation/workflows';
import { getPairData } from '@dislocation/providers';
import { DataState } from '@dislocation/core';

/**
 * Minimal test harness for the cross‑market dislocation desk.
 *
 * The tests exercise the detection pipeline on the provided fixtures and verify
 * core invariants: all configured pairs are processed, classification and
 * severity fields are present, and provider error handling works for unknown
 * pairs. Additional tests can be added as needed.
 */
async function runTests() {
  // Test detection on all fixtures.
  const anomalies = await detectAll();
  assert.strictEqual(anomalies.length, 3, 'Expected three anomalies (one per pair)');
  const pairIds = anomalies.map(a => a.pairId);
  assert.ok(pairIds.includes('dual_listing'), 'dual_listing pair missing');
  assert.ok(pairIds.includes('etf_leader'), 'etf_leader pair missing');
  assert.ok(pairIds.includes('basis_distortion'), 'basis_distortion pair missing');
  for (const anomaly of anomalies) {
    assert.ok(typeof anomaly.severity === 'number', 'Severity must be numeric');
    assert.ok(anomaly.classification === 'REAL' || anomaly.classification === 'MICROSTRUCTURE' || anomaly.classification === 'INCOMPARABLE', 'Unexpected classification');
    assert.ok(anomaly.confidence >= 0 && anomaly.confidence <= 1, 'Confidence should be between 0 and 1');
  }
  // Test provider error handling.
  const unknown = await getPairData('unknown_pair');
  assert.strictEqual(unknown.state, DataState.NOT_AVAILABLE, 'Unknown pair should return NOT_AVAILABLE');
  assert.strictEqual(unknown.data, null, 'Unknown pair should return null data');

  // Hostile input tests. These should degrade to LOW_CONFIDENCE with null data.
  const hostileIds = ['hostile_invalid', 'hostile_missing', 'hostile_bad_data'];
  for (const hid of hostileIds) {
    const result = await getPairData(hid);
    assert.strictEqual(result.state, DataState.LOW_CONFIDENCE, `Hostile pair ${hid} should be LOW_CONFIDENCE`);
    assert.strictEqual(result.data, null, `Hostile pair ${hid} should return null data`);
    assert.ok(result.warnings.length > 0, `Hostile pair ${hid} should report warnings`);
  }
  console.log('All tests passed.');
}
runTests().catch(err => {
  console.error('Tests failed:', err);
  process.exit(1);
});
