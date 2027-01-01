import { ridgeline } from '@lib/brand';

// The sun follows the same quadratic as the tick marks. No clock, scroll listener or stored image URLs.
export default function ReadingLandscape({ progress }: { progress?: number }) {
  const fraction = progress === undefined ? 0 : progress / 100;
  const point = (at: number) => `translate(${30 + 300 * at} ${47 - 104 * at * (1 - at)})`;
  return (
    <svg className="reading-landscape" viewBox="0 0 360 108" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="reading-sky" x1="0%" x2="0%" y1="0%" y2="100%">
          <stop stopColor="var(--zenith)" />
          <stop offset=".72" stopColor="var(--horizon)" />
        </linearGradient>
        <pattern id="reading-etch" width="3" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 3L3 0" stroke="var(--horizon)" opacity=".35" strokeWidth=".55" />
        </pattern>
      </defs>
      <path fill="url(#reading-sky)" d="M0 0H360V108H0Z" />
      <g stroke="currentColor" strokeWidth=".7">
        <path d="M30 47Q180 -5 330 47" opacity=".64" />
        <path d="M30 51Q180 -1 330 51" strokeDasharray="1 3" opacity=".45" />
        {Array.from({ length: 21 }, (_, i) => (
          <path key={point(i / 20)} d={i % 5 === 0 ? 'M0 -6V3' : 'M0 -3V0'} transform={point(i / 20)} opacity=".72" />
        ))}
      </g>
      <g transform={point(fraction)} data-sun="">
        <circle r="16" stroke="currentColor" opacity=".4" strokeWidth=".65" />
        <circle r="12" fill="var(--sun)" />
        <path d="M-10 4h20m-18 3h16m-14 3h12" stroke="var(--horizon)" strokeWidth="1.2" />
      </g>
      <path
        d="M0 59l26 8 33-8 9 4 8-2 40 15 28-14 9 2 31-12 12 5 16-2 28 18 35-18 24 9 15-5 24 9 22-5v55H0Z"
        fill="var(--ridge)"
        opacity=".22"
      />
      <g transform="translate(43 34) scale(.73)" strokeLinejoin="round">
        <path d={`${ridgeline.outline}V100H0Z`} fill="var(--ridge)" stroke="var(--ridge)" />
        <path d={`${ridgeline.outline}V100H0Z`} fill="url(#reading-etch)" />
        <path d={`${ridgeline.shadows} M0 0 ${ridgeline.foothills}`} stroke="var(--horizon)" strokeWidth=".95" />
      </g>
      <path
        d="M0 49l11 5 4-2 14 9 13 2 28 12 13-3 35 11 33 4 33 12 21-6 28 1 31-11 8 1 20-7 11 2 15-6 17-6 25-1v45H0Z"
        fill="var(--valley)"
      />
      <path d="M0 71l47 4 16 6 20 1 30 10 32 2 15 4 36 3 44-3 23-5 39-5 21-10 12 1 25-9v39H0Z" fill="var(--forest)" />
      <path d="M0 108h360" stroke="var(--forest)" strokeWidth="2" />
    </svg>
  );
}
