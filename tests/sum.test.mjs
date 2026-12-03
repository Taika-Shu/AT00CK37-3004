import test from 'node:test';
import assert from 'node:assert/strict';
import { sum } from '../src/math/statisticsUtils.js';

test('sum returns the total steps for three days', () => {
  const dailySteps = [3000, 4500, 2500];
  const actualTotal = sum(dailySteps);

  assert.equal(actualTotal, 10000);
});