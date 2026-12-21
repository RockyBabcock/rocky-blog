import assert from 'node:assert/strict';
import test from 'node:test';
import { pickLine, selectedCode } from './code-lines';

test('a second pick completes a range in either direction and the next starts over', () => {
  const first = pickLine(null, 4);
  assert.deepEqual(first, { anchor: 4, end: 4 });
  assert.equal(pickLine(first, 4), null);
  const reverse = pickLine(first, 1);
  assert.deepEqual(reverse, { anchor: 4, end: 1 });
  assert.deepEqual(pickLine(reverse, 2), { anchor: 2, end: 2 });
  assert.deepEqual(pickLine(reverse, 5, true), { anchor: 4, end: 5 });
});

test('range copying keeps original indentation, blank lines, Unicode and trailing spaces', () => {
  const source = 'start\n  横排\n\n\treturn 1;  \nend\n';
  const expected = '  横排\n\n\treturn 1;  ';
  assert.equal(selectedCode(source, null), source);
  assert.equal(selectedCode(source, { anchor: 1, end: 3 }), expected);
  assert.equal(selectedCode(source, { anchor: 3, end: 1 }), expected);
  assert.equal(selectedCode(source, { anchor: 2, end: 2 }), '');
  assert.equal(selectedCode(source, { anchor: 4, end: 5 }), 'end\n');
});

test('CRLF separators survive a range without leaking the next carriage return', () => {
  const source = 'one\r\ntwo\r\nthree';
  assert.equal(selectedCode(source, { anchor: 0, end: 1 }), 'one\r\ntwo');
  assert.equal(selectedCode(source, { anchor: 2, end: 2 }), 'three');
  assert.equal(selectedCode(source, null), source);
});
