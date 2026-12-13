/**
 * Weekly step tracker.
 * The original three-day example is in sum.test.mjs.
 * Each test checks one public function independently.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { isEmpty } from '../src/arrays/basicArrayUtils.js';
import { filter } from '../src/collections/groupCollectionUtils.js';
import { isDefined } from '../src/logic/guardUtils.js';
import { roundTo } from '../src/math/roundingUtils.js';
import { average, max, min, sum } from '../src/math/statisticsUtils.js';
import { inRange, isInteger } from '../src/validation/numberValidationUtils.js';

// Register each test case separately for clear CI results.
function checkCases(fn, cases) {
  for (const [description, args, expected] of cases) {
    test(`${fn.name}: ${description}`, () => {
      assert.deepStrictEqual(fn(...args), expected);
    });
  }
}

// 1. Check whether a reading is present.
// Zero steps and missing data have different meanings.
checkCases(isDefined, [
  ['zero is a recorded value', [0], true],
  ['ordinary step count', [3800], true],
  ['null reading', [null], false],
  ['undefined reading', [undefined], false],
  ['empty string is present', [''], true],
  ['false is a defined value', [false], true],
]);

// 2. Check whether step counts are integers.
checkCases(isInteger, [
  ['zero steps', [0], true],
  ['whole step count', [6500], true],
  ['negative integer', [-1], true],
  ['fractional count', [14.5], false],
  ['numeric string', ['6500'], false],
  ['missing value', [null], false],
  ['NaN', [NaN], false],
  ['infinity', [Infinity], false],
]);

// 3. Check boundaries and numeric ranges.
// The example limits are test data.
checkCases(inRange, [
  ['lower boundary', [0, 0, 20000], true],
  ['upper boundary', [20000, 0, 20000], true],
  ['below lower boundary', [-1, 0, 20000], false],
  ['above upper boundary', [20001, 0, 20000], false],
  ['inside a range', [7500, 5000, 9000], true],
  ['outside a range', [4999, 5000, 9000], false],
  ['single allowed value', [5, 5, 5], true],
  ['invalid numeric value', [NaN, 0, 20000], false],
]);

// 4. Filter daily readings using different conditions.
checkCases(filter, [
  ['keep zero when only null is missing',
    [[3000, 0, null, 6000], value => value !== null],
    [3000, 0, 6000]],

  ['keep days meeting the target',
    [[8000, 4000, 9000, 8000], value => value >= 8000],
    [8000, 9000, 8000]],

  ['select zero-step days',
    [[0, 1200, 0], value => value === 0],
    [0, 0]],

  ['nothing matches', [[1, 2, 3], () => false], []],
  ['all readings missing',
    [[null, undefined], value => value != null], []],
  ['empty week', [[], () => true], []],
]);

// Verify that filtering checks every reading without changing the input.
test('filter visits every reading once', () => {
  const readings = Object.freeze([20, 0, 12]);
  const visited = [];

  const actual = filter(readings, value => {
    visited.push(value);
    return value < 15;
  });

  assert.deepStrictEqual(visited, [20, 0, 12]);
  assert.deepStrictEqual(actual, [0, 12]);
});

// 5. Check whether the array contains any records.
checkCases(isEmpty, [
  ['no readings', [[]], true],
  ['one recorded zero', [[0]], false],
  ['one null entry', [[null]], false],
  ['full week of zeros', [[0, 0, 0, 0, 0, 0, 0]], false],
]);

// 6. Calculate total steps.
checkCases(sum, [
  ['one day', [[8100]], 8100],
  ['zero steps for the week', [[0, 0, 0, 0, 0, 0, 0]], 0],
  ['repeated counts', [[500, 500, 0, 500]], 1500],
  ['seven different daily counts',
    [[1000, 2000, 3000, 4000, 5000, 6000, 7000]], 28000],
  ['signed numbers', [[10, -12, 1]], -1],
  ['read-only array', [Object.freeze([20, 10, 5])], 35],
]);

// 7. Calculate average daily steps.
checkCases(average, [
  ['one day', [[1234]], 1234],
  ['include recorded zero', [[3000, 0, 6000]], 3000],
  ['all zeros', [[0, 0, 0]], 0],
  ['fractional average', [[3000, 3001]], 3000.5],
  ['complete week',
    [[0, 1000, 1000, 2000, 3000, 3000, 4000]], 2000],
  ['repeating decimal', [[1, 1, 2]], 4 / 3],
]);

// 8. Identify the lowest daily step count.
checkCases(min, [
  ['zero in the middle', [[3000, 0, 6000]], 0],
  ['one reading', [[1700]], 1700],
  ['smallest first', [[2, 10, 50]], 2],
  ['smallest last', [[40, 30, 20]], 20],
  ['repeated minimum', [[4, 2, 2, 9]], 2],
  ['negative values', [[-2, -8, -3]], -8],
]);

// 9. Identify the highest daily step count.
checkCases(max, [
  ['one reading', [[1700]], 1700],
  ['largest first', [[6000, 0, 3000]], 6000],
  ['largest in the middle', [[2, 10, 3]], 10],
  ['largest last', [[100, 500, 900]], 900],
  ['repeated maximum', [Object.freeze([7, 4, 7])], 7],
  ['negative values', [[-10, -3, -9]], -3],
]);

// 10. Round averages for display.
checkCases(roundTo, [
  ['round down', [4200.25, 0], 4200],
  ['round up', [4200.75, 0], 4201],
  ['halfway value', [4200.5, 0], 4201],
  ['one decimal place', [3300.875, 1], 3300.9],
  ['two decimal places', [3300.125, 2], 3300.13],
  ['zero stays zero', [0, 2], 0],
  ['round to next whole number', [99.96875, 1], 100],
]);