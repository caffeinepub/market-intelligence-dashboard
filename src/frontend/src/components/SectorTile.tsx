import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { Classification, TrendDirection } from "../backend";
import type { SectorRating } from "../backend";

const classConfig: Record<
  Classification,
  { label: string; color: string; bg: string; border: string }
> = {
  [Classification.strong]: {
    label: "STRONG",
    color: "#22C55E",
    bg: "#0D2818",
    border: "#1A4D2E",
  },
  [Classification.moderate]: {
    label: "MODERATE",
    color: "#F5B942",
    bg: "#2A2410",
    border: "#4D3E1A",
  },
  [Classification.highRisk]: {
    label: "HIGH RISK",
    color: "#EF4444",
    bg: "#2A1014",
    border: "#4D1A1E",
  },
  [Classification.neutral]: {
    label: "NEUTRAL",
    color: "#9CA3AF",
    bg: "#1E242C",
    border: "#2E3A4A",
  },
};

interface SectorTileProps {
  sector: SectorRating;
  compact?: boolean;
}

export function SectorTile({ sector, compact = false }: SectorTileProps) {
  const cfg =
    classConfig[sector.classification] || classConfig[Classification.neutral];
  const score = Number(sector.score);

  const TrendIcon =
    sector.trend === TrendDirection.up
      ? TrendingUp
      : sector.trend === TrendDirection.down
        ? TrendingDown
        : Minus;

  const trendColor =
    sector.trend === TrendDirection.up
      ? "#22C55E"
      : sector.trend === TrendDirection.down
        ? "#EF4444"
        : "#9CA3AF";

  return (
    <div
      className="rounded-xl p-3 flex flex-col gap-1.5 transition-all duration-200 hover:shadow-card-hover"
      style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wide text-[#E7EEF6] leading-tight">
          {sector.sector}
        </span>
        <span
          className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full whitespace-nowrap flex-shrink-0"
          style={{
            color: cfg.color,
            background: `${cfg.color}22`,
            border: `1px solid ${cfg.color}44`,
          }}
        >
          {cfg.label}
        </span>
      </div>

      {/* Score bar */}
      {!compact && (
        <div className="w-full h-1 rounded-full bg-[#273241] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${score}%`, background: cfg.color }}
          />
        </div>
      )}

      {/* Bottom row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1" style={{ color: trendColor }}>
          <TrendIcon size={12} />
          <span className="text-[11px] font-medium">
            {sector.trend === TrendDirection.up
              ? "Improving"
              : sector.trend === TrendDirection.down
                ? "Declining"
                : "Stable"}
          </span>
        </div>
        <span
          className="font-mono text-[11px] font-bold"
          style={{ color: cfg.color }}
        >
          {score}
        </span>
      </div>
    </div>
  );
}
