/** Zero-based offsets. Keep the first click as the anchor, including when extending upward. */
export type LineRange = { anchor: number; end: number };
export function pickLine(range: LineRange | null, line: number, extend = false): LineRange | null {
  if (range && extend) return { anchor: range.anchor, end: line };
  if (!range || range.anchor !== range.end) return { anchor: line, end: line };
  return range.anchor === line ? null : { anchor: range.anchor, end: line };
}

export function selectedCode(source: string, range: LineRange | null) {
  if (!range) return source;
  const start = Math.min(range.anchor, range.end);
  const end = Math.max(range.anchor, range.end);
  return source
    .split('\n')
    .slice(start, end + 1)
    .join('\n')
    .replace(/\r$/, '');
}
