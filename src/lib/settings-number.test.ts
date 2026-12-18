import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FONT_PRESETS, purgeLegacyFontCache, resolveStoredFontPreset } from '../store/settings-constants';
import { formatNumberInput, parsePositiveNumberInput, roundStepValue, stepPositiveNumber } from './settings-number';

describe('formatNumberInput', () => {
  it('formats numbers as strings and null as empty string', () => {
    assert.equal(formatNumberInput(16), '16');
    assert.equal(formatNumberInput(1.7), '1.7');
    assert.equal(formatNumberInput(null), '');
  });
});

describe('parsePositiveNumberInput', () => {
  it('accepts finite positive integers and decimals', () => {
    assert.deepEqual(parsePositiveNumberInput('18', false), { valid: true, value: 18 });
    assert.deepEqual(parsePositiveNumberInput(' 1.75 ', false), { valid: true, value: 1.75 });
  });

  it('handles empty strings according to allowsEmpty', () => {
    assert.deepEqual(parsePositiveNumberInput('', true), { valid: true, value: null });
    assert.deepEqual(parsePositiveNumberInput('   ', true), { valid: true, value: null });
    assert.deepEqual(parsePositiveNumberInput('', false), { valid: false });
  });

  it('rejects zero, negative, NaN, and Infinity values', () => {
    assert.deepEqual(parsePositiveNumberInput('0', false), { valid: false });
    assert.deepEqual(parsePositiveNumberInput('-5', true), { valid: false });
    assert.deepEqual(parsePositiveNumberInput('abc', false), { valid: false });
    assert.deepEqual(parsePositiveNumberInput('Infinity', false), { valid: false });
  });
});

describe('stepPositiveNumber', () => {
  it('steps cleanly without floating-point drift', () => {
    assert.equal(roundStepValue(1.6 + 0.1), 1.7);
    assert.equal(stepPositiveNumber(1.6, undefined, 0.1, 1), 1.7);
    assert.equal(stepPositiveNumber(1.6, undefined, 0.1, -1), 1.5);
  });

  it('uses fallback when value is null', () => {
    assert.equal(stepPositiveNumber(null, 65, 1, 1), 66);
    assert.equal(stepPositiveNumber(null, 65, 1, -1), 64);
    assert.equal(stepPositiveNumber(null, undefined, 1, 1), null);
  });

  it('refuses to step to zero or negative values', () => {
    assert.equal(stepPositiveNumber(1, undefined, 1, -1), null);
    assert.equal(stepPositiveNumber(0.1, undefined, 0.1, -1), null);
  });
});

describe('font preset migration and legacy cache cleanup', () => {
  it('exposes the four zero-shard editorial presets with editorial first', () => {
    assert.deepEqual(FONT_PRESETS, ['editorial', 'serif', 'system', 'wenkai']);
  });

  it('preserves valid presets and migrates legacy round or unknown values to editorial', () => {
    assert.deepEqual(resolveStoredFontPreset(null), { preset: 'editorial', migrated: false });
    assert.deepEqual(resolveStoredFontPreset('editorial'), { preset: 'editorial', migrated: false });
    assert.deepEqual(resolveStoredFontPreset('serif'), { preset: 'serif', migrated: false });
    assert.deepEqual(resolveStoredFontPreset('system'), { preset: 'system', migrated: false });
    assert.deepEqual(resolveStoredFontPreset('wenkai'), { preset: 'wenkai', migrated: false });
    assert.deepEqual(resolveStoredFontPreset('round'), { preset: 'editorial', migrated: true });
    assert.deepEqual(resolveStoredFontPreset('obsolete'), { preset: 'editorial', migrated: true });
  });

  it('purges legacy font_cache_* localStorage blobs without touching active site preferences', () => {
    const map = new Map<string, string>([
      ['font_cache_ChillRoundFRegular', '@font-face{}'],
      ['font_cache_GenJyuuGothic', '@font-face{}'],
      ['rounded-font-v1', 'cached'],
      ['theme', 'dark'],
      ['reader-font-preset', 'serif'],
      ['rocky-blog:saved-articles:v1', '[]'],
    ]);
    const mockStorage = {
      get length() {
        return map.size;
      },
      key(index: number) {
        return [...map.keys()][index] ?? null;
      },
      removeItem(key: string) {
        map.delete(key);
      },
    };

    const removed = purgeLegacyFontCache(mockStorage);
    assert.equal(removed, 3);
    assert.deepEqual([...map.keys()].sort(), ['reader-font-preset', 'rocky-blog:saved-articles:v1', 'theme']);
  });
});
