type CourtLinesProps = {
  className?: string;
};

export default function CourtLines({ className }: CourtLinesProps) {
  return (
    <svg
      viewBox="0 0 180 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
      className={className}
    >
      <rect x="0.5" y="0.5" width="179" height="95" vectorEffect="non-scaling-stroke" />
      <line x1="0" y1="13" x2="180" y2="13" vectorEffect="non-scaling-stroke" />
      <line x1="0" y1="83" x2="180" y2="83" vectorEffect="non-scaling-stroke" />
      <line x1="48" y1="13" x2="48" y2="83" vectorEffect="non-scaling-stroke" />
      <line x1="132" y1="13" x2="132" y2="83" vectorEffect="non-scaling-stroke" />
      <line x1="48" y1="48" x2="132" y2="48" vectorEffect="non-scaling-stroke" />
      <line x1="90" y1="0" x2="90" y2="96" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
