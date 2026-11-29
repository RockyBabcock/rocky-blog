import assert from 'node:assert/strict';
import test from 'node:test';
import { isMotionLevel, MOTION_DEFAULTS, normalizeMotionConfig } from './motion';

test('an absent section resolves to the lively default', () => {
  assert.deepEqual(normalizeMotionConfig(undefined), MOTION_DEFAULTS);
  assert.deepEqual(normalizeMotionConfig(null), MOTION_DEFAULTS);
  assert.deepEqual(normalizeMotionConfig({}), MOTION_DEFAULTS);
  assert.equal(MOTION_DEFAULTS.level, 'lively');
});

test('normalizes each supported motion level', () => {
  assert.deepEqual(normalizeMotionConfig({ level: 'subtle' }), { level: 'subtle' });
  assert.deepEqual(normalizeMotionConfig({ level: 'reduced' }), { level: 'reduced' });
});

test('unknown levels fall back to the default', () => {
  assert.deepEqual(normalizeMotionConfig({ level: 'wild' } as never), MOTION_DEFAULTS);
});

test('isMotionLevel accepts exactly the three levels', () => {
  for (const level of ['lively', 'subtle', 'reduced']) assert.equal(isMotionLevel(level), true);
  for (const value of ['off', '', null, undefined, 1]) assert.equal(isMotionLevel(value), false);
});
