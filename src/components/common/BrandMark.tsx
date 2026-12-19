import { rbOutline } from '@lib/brand';

interface Props {
  variant?: 'monogram' | 'colophon-crest';
  className?: string;
}

export default function BrandMark({ variant = 'monogram', className = '' }: Props) {
  const crest = variant === 'colophon-crest';
  return (
    <svg
      viewBox={crest ? '-35 0 110 32' : '0 0 40 32'}
      width={crest ? 96 : 28}
      height={crest ? 28 : 22}
      aria-hidden="true"
      className={`brand-mark shrink-0 ${className}`}
    >
      <path fillRule="evenodd" d={rbOutline} />
      {crest && (
        <g className="brand-horizon">
          <path d="M-35 16h18l5-5 5 5h3m48 0h4l6-6 6 6h15" stroke="currentColor" fill="none" />
          <circle cx="56" cy="6" r="2.8" />
        </g>
      )}
    </svg>
  );
}
