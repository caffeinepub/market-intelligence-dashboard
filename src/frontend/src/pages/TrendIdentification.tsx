import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { motion } from "motion/react";

type Direction = "UP" | "DOWN" | "NEUTRAL";
type Timeframe = "structural" | "cyclical" | "tactical";

interface Trend {
  name: string;
  direction: Direction;
  description: string;
  timeframe: Timeframe;
}

const STRUCTURAL_TRENDS: Trend[] = [
  {
    name: "Energy Diversification",
    direction: "UP",
    description:
      "Ethanol push, alternate LNG sourcing, supply chain realignment away from Gulf dependency",
    timeframe: "structural",
  },
  {
    name: "Ethanol Blending Push",
    direction: "UP",
    description:
      "Cap sugar exports at 1 MT, push >20% blending to reduce oil import dependence",
    timeframe: "structural",
  },
  {
    name: "Supply Chain Realignment",
    direction: "UP",
    description:
      "Away from Gulf-dependent energy, domestic alternatives accelerating",
    timeframe: "structural",
  },
];

const CYCLICAL_TRENDS: Trend[] = [
  {
    name: "Input Cost Spike",
    direction: "DOWN",
    description:
      "Petrochemicals ↑75%, LPG shortage, freight costs rising, 4-year high input inflation",
    timeframe: "cyclical",
  },
  {
    name: "Demand Slowdown",
    direction: "DOWN",
    description:
      "Tourism -70-80%, MSME demand weak (34 cr employment at risk), plastic demand falling",
    timeframe: "cyclical",
  },
  {
    name: "Fiscal Slippage Risk",
    direction: "DOWN",
    description:
      "Excise cuts ₹5,500 cr loss, customs ₹1,800 cr, total FY27 risk ₹1.32T",
    timeframe: "cyclical",
  },
  {
    name: "Services PMI Moderation",
    direction: "DOWN",
    description:
      "PMI 57.5 from 58.1 (14-month low), input inflation fastest in ~4 years, employment still expanding",
    timeframe: "cyclical",
  },
];

const TACTICAL_TRENDS: Trend[] = [
  {
    name: "Excise Duty Cuts",
    direction: "NEUTRAL",
    description:
      "Petrol/diesel duty cuts to control consumer inflation; revenue loss risk ongoing",
    timeframe: "tactical",
  },
  {
    name: "LPG Prioritization",
    direction: "UP",
    description:
      "OMCs deferring maintenance shutdowns, 1,500 show-cause notices, 41 distributors suspended to maximize output",
    timeframe: "tactical",
  },
  {
    name: "Fertiliser Gas Allocation ↑",
    direction: "UP",
    description:
      "Gas supply raised from 70-80% to 90% to support urea production and kharif demand",
    timeframe: "tactical",
  },
  {
    name: "MSME Support Proposal",
    direction: "NEUTRAL",
    description:
      "Emergency support proposal announced for 7.89 cr enterprises; 34 cr employment buffer — status: pending",
    timeframe: "tactical",
  },
  {
    name: "RBI BC Restructuring",
    direction: "NEUTRAL",
    description:
      "Business correspondent norms being revised to ease credit flow to MSMEs and rural sector",
    timeframe: "tactical",
  },
];

const MACRO_PILLS = [
  {
    label: "Macro Bias: Cautiously Bearish",
    color: "#EF4444",
    bg: "rgba(239,68,68,0.12)",
  },
  {
    label: "Liquidity: Tightening",
    color: "#F5B942",
    bg: "rgba(245,185,66,0.12)",
  },
  { label: "Short-Term: Risk", color: "#EF4444", bg: "rgba(239,68,68,0.12)" },
  {
    label: "Long-Term: Opportunity",
    color: "#22C55E",
    bg: "rgba(34,197,94,0.12)",
  },
];

const SECTION_META = {
  structural: {
    title: "Structural Trends",
    timeframe: "1–3 Year Horizon",
    borderColor: "#8B5CF6",
    badge: { bg: "rgba(139,92,246,0.12)", text: "#8B5CF6" },
  },
  cyclical: {
    title: "Cyclical Trends",
    timeframe: "3–12 Month Horizon",
    borderColor: "#F5B942",
    badge: { bg: "rgba(245,185,66,0.12)", text: "#F5B942" },
  },
  tactical: {
    title: "Tactical / Policy Trends",
    timeframe: "0–3 Month Horizon",
    borderColor: "#3B82F6",
    badge: { bg: "rgba(59,130,246,0.12)", text: "#3B82F6" },
  },
};

function DirectionIcon({ direction }: { direction: Direction }) {
  if (direction === "UP")
    return (
      <TrendingUp size={15} className="shrink-0" style={{ color: "#22C55E" }} />
    );
  if (direction === "DOWN")
    return (
      <TrendingDown
        size={15}
        className="shrink-0"
        style={{ color: "#EF4444" }}
      />
    );
  return <Minus size={15} className="shrink-0" style={{ color: "#F5B942" }} />;
}

function TrendCard({ trend, delay }: { trend: Trend; delay: number }) {
  const meta = SECTION_META[trend.timeframe];
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.2 }}
      className="flex items-start gap-3 p-3 rounded-lg mb-2"
      style={{
        background: "#0B0F14",
        border: "1px solid #273241",
        borderLeft: `3px solid ${meta.borderColor}`,
      }}
    >
      <div className="mt-0.5">
        <DirectionIcon direction={trend.direction} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <span className="text-sm font-semibold text-[#E7EEF6]">
            {trend.name}
          </span>
          <span
            className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded"
            style={{ background: meta.badge.bg, color: meta.badge.text }}
          >
            {trend.timeframe}
          </span>
        </div>
        <p className="text-xs text-[#9AA6B2] leading-relaxed">
          {trend.description}
        </p>
      </div>
    </motion.div>
  );
}

function TrendSection({
  title,
  timeframe,
  trends,
  meta,
}: {
  title: string;
  timeframe: string;
  trends: Trend[];
  meta: (typeof SECTION_META)[keyof typeof SECTION_META];
}) {
  return (
    <div
      className="rounded-xl p-5 mb-5"
      style={{ background: "#151D27", border: "1px solid #273241" }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-1 h-8 rounded-full"
            style={{ background: meta.borderColor }}
          />
          <div>
            <h3 className="text-sm font-bold text-[#E7EEF6]">{title}</h3>
            <p className="text-[11px] text-[#7E8A97]">{timeframe}</p>
          </div>
        </div>
        <span
          className="text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded"
          style={{ background: meta.badge.bg, color: meta.badge.text }}
        >
          {trends.length} trends tracked
        </span>
      </div>
      <div>
        {trends.map((trend, i) => (
          <TrendCard key={trend.name} trend={trend} delay={i * 0.05} />
        ))}
      </div>
    </div>
  );
}

export function TrendIdentification() {
  return (
    <div className="p-6 min-h-full">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-lg font-bold text-[#E7EEF6] mb-1">
          Trend Identification
        </h2>
        <p className="text-xs text-[#7E8A97]">
          Three-tier tracker — structural, cyclical &amp; tactical
        </p>
      </div>

      {/* Dominant Earnings Driver banner */}
      <div
        className="mb-5 p-3 rounded-lg flex items-center gap-3"
        style={{
          background: "rgba(239,68,68,0.08)",
          border: "1px solid rgba(239,68,68,0.25)",
        }}
      >
        <span
          className="text-[10px] font-bold uppercase tracking-widest"
          style={{ color: "#EF4444" }}
        >
          Dominant Earnings Driver
        </span>
        <span className="text-xs font-semibold text-[#E7EEF6]">
          Energy cost inflation + demand destruction
        </span>
      </div>

      {/* Structural */}
      <TrendSection
        title={SECTION_META.structural.title}
        timeframe={SECTION_META.structural.timeframe}
        trends={STRUCTURAL_TRENDS}
        meta={SECTION_META.structural}
      />

      {/* Cyclical */}
      <TrendSection
        title={SECTION_META.cyclical.title}
        timeframe={SECTION_META.cyclical.timeframe}
        trends={CYCLICAL_TRENDS}
        meta={SECTION_META.cyclical}
      />

      {/* Tactical */}
      <TrendSection
        title={SECTION_META.tactical.title}
        timeframe={SECTION_META.tactical.timeframe}
        trends={TACTICAL_TRENDS}
        meta={SECTION_META.tactical}
      />

      {/* Macro summary bar */}
      <div
        className="rounded-xl p-4"
        style={{ background: "#151D27", border: "1px solid #273241" }}
      >
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#7E8A97] mb-3">
          Current Macro Bias
        </p>
        <div className="flex flex-wrap gap-2">
          {MACRO_PILLS.map((pill) => (
            <span
              key={pill.label}
              className="text-[11px] font-semibold px-3 py-1.5 rounded-full"
              style={{ background: pill.bg, color: pill.color }}
            >
              {pill.label}
            </span>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center">
        <p className="text-[11px] text-[#4A5568]">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
