interface SemiCircleGaugeProps {
  value: number;
  max?: number;
  color: string;
  label: string;
  size?: number;
}

export function SemiCircleGauge({
  value,
  max = 100,
  color,
  label,
  size = 120,
}: SemiCircleGaugeProps) {
  const pct = Math.min(1, Math.max(0, value / max));
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 12;
  const strokeWidth = 10;

  const startAngle = Math.PI;
  const filledAngle = startAngle + pct * Math.PI;

  const polarToCartesian = (angle: number) => ({
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle),
  });

  const start = polarToCartesian(startAngle);
  const trackEnd = polarToCartesian(0);
  const fillEnd = polarToCartesian(filledAngle);

  const trackPath = `M ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${trackEnd.x} ${trackEnd.y}`;
  const largeFill = pct > 0.5 ? 1 : 0;
  const fillPath =
    pct > 0
      ? `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeFill} 1 ${fillEnd.x} ${fillEnd.y}`
      : "";

  return (
    <div className="flex flex-col items-center">
      <svg
        width={size}
        height={size / 2 + 16}
        viewBox={`0 0 ${size} ${size / 2 + 16}`}
        role="img"
        aria-label={`${label}: ${value}%`}
      >
        <path
          d={trackPath}
          fill="none"
          stroke="#2A3440"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {fillPath && (
          <path
            d={fillPath}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        )}
        <text
          x={cx}
          y={size / 2 + 4}
          textAnchor="middle"
          fill="#E7EEF6"
          fontSize={size * 0.17}
          fontWeight="700"
          fontFamily="GeistMono, monospace"
        >
          {value}%
        </text>
      </svg>
      <span
        className="text-xs font-semibold uppercase tracking-wider mt-1"
        style={{ color }}
      >
        {label}
      </span>
    </div>
  );
}
