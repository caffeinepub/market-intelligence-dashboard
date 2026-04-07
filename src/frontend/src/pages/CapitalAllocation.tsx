import { AlertTriangle, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { motion } from "motion/react";

type AllocationLevel =
  | "OVERWEIGHT"
  | "NEUTRAL"
  | "MODERATE"
  | "UNDERWEIGHT"
  | "AVOID";

const ALLOCATION_STYLE: Record<
  AllocationLevel,
  { bg: string; text: string; border: string }
> = {
  OVERWEIGHT: {
    bg: "rgba(34,197,94,0.15)",
    text: "#22C55E",
    border: "rgba(34,197,94,0.3)",
  },
  NEUTRAL: {
    bg: "rgba(156,163,175,0.12)",
    text: "#9CA3AF",
    border: "rgba(156,163,175,0.3)",
  },
  MODERATE: {
    bg: "rgba(245,185,66,0.12)",
    text: "#F5B942",
    border: "rgba(245,185,66,0.3)",
  },
  UNDERWEIGHT: {
    bg: "rgba(239,68,68,0.12)",
    text: "#EF4444",
    border: "rgba(239,68,68,0.3)",
  },
  AVOID: {
    bg: "rgba(127,29,29,0.3)",
    text: "#F87171",
    border: "rgba(248,113,113,0.3)",
  },
};

interface AllocationRow {
  theme: string;
  earnings: string;
  duration: string;
  risk: string;
  allocation: AllocationLevel;
}

const ALLOCATION_MATRIX: AllocationRow[] = [
  {
    theme: "Energy Security",
    earnings: "High",
    duration: "Long",
    risk: "Medium",
    allocation: "OVERWEIGHT",
  },
  {
    theme: "Fertilisers",
    earnings: "High",
    duration: "Medium",
    risk: "Low",
    allocation: "OVERWEIGHT",
  },
  {
    theme: "Private Banks",
    earnings: "Moderate",
    duration: "Long",
    risk: "Medium",
    allocation: "NEUTRAL",
  },
  {
    theme: "Services Exports",
    earnings: "Moderate",
    duration: "Medium",
    risk: "Low",
    allocation: "MODERATE",
  },
  {
    theme: "MSMEs",
    earnings: "Weak",
    duration: "Short",
    risk: "High",
    allocation: "UNDERWEIGHT",
  },
  {
    theme: "Tourism",
    earnings: "Weak",
    duration: "Short",
    risk: "High",
    allocation: "AVOID",
  },
  {
    theme: "Plastics MSMEs",
    earnings: "Weak",
    duration: "Short",
    risk: "Very High",
    allocation: "AVOID",
  },
  {
    theme: "Manufacturing (Low PP)",
    earnings: "Weak",
    duration: "Short",
    risk: "High",
    allocation: "UNDERWEIGHT",
  },
];

const PORTFOLIO_STANCE = [
  {
    stance: "OVERWEIGHT",
    color: "#22C55E",
    bg: "rgba(34,197,94,0.07)",
    border: "rgba(34,197,94,0.25)",
    items: [
      "Energy Infra",
      "Fertilisers",
      "Aegis Logistics",
      "Chambal Fertilisers",
      "Gujarat State Petronet",
    ],
    icon: TrendingUp,
  },
  {
    stance: "NEUTRAL",
    color: "#9CA3AF",
    bg: "rgba(156,163,175,0.07)",
    border: "rgba(156,163,175,0.25)",
    items: ["Private Banks", "ICICI Securities", "Services Exports"],
    icon: Minus,
  },
  {
    stance: "UNDERWEIGHT / AVOID",
    color: "#EF4444",
    bg: "rgba(239,68,68,0.07)",
    border: "rgba(239,68,68,0.25)",
    items: [
      "MSMEs",
      "Consumption Cyclicals",
      "Plastics MSMEs",
      "Tourism Small Caps",
    ],
    icon: TrendingDown,
  },
];

interface ScenarioData {
  scenario: string;
  probability: number;
  description: string;
  color: string;
  barColor: string;
  impact: string;
}

const SCENARIOS: ScenarioData[] = [
  {
    scenario: "Base",
    probability: 65,
    description: "Oil stabilizes, growth slows mildly, inflation ~5%",
    color: "#F5B942",
    barColor: "#F5B942",
    impact:
      "Moderate positive for defensives (Energy, Fertilisers, Private Banks)",
  },
  {
    scenario: "Bull",
    probability: 20,
    description: "War de-escalation, energy normalizes, MSME recovery",
    color: "#22C55E",
    barColor: "#22C55E",
    impact: "Strong positive across sectors; cyclicals re-rate sharply",
  },
  {
    scenario: "Bear",
    probability: 15,
    description: "Oil >$100, MSME collapse, GDP -1% impact",
    color: "#EF4444",
    barColor: "#EF4444",
    impact: "Severe negative for cyclicals; defensives hold but compress",
  },
];

interface StockPick {
  ticker: string;
  company: string;
  score: number;
  thesis: string;
  allocation: AllocationLevel;
}

const STOCK_PICKS: StockPick[] = [
  {
    ticker: "AEGISLOG",
    company: "Aegis Logistics",
    score: 84,
    thesis: "LPG infra beneficiary — direct play on supply crunch",
    allocation: "OVERWEIGHT",
  },
  {
    ticker: "CHAMBLFERT",
    company: "Chambal Fertilisers",
    score: 82,
    thesis: "Gas supply normalization + kharif demand trigger",
    allocation: "OVERWEIGHT",
  },
  {
    ticker: "DEEPAKFERT",
    company: "Deepak Fertilisers",
    score: 81,
    thesis: "Policy-backed upside, gas allocation ↑",
    allocation: "OVERWEIGHT",
  },
  {
    ticker: "GSPL",
    company: "Gujarat State Petronet",
    score: 80,
    thesis: "Gas infra play — critical infrastructure beneficiary",
    allocation: "OVERWEIGHT",
  },
  {
    ticker: "PARADEEP",
    company: "Paradeep Phosphates",
    score: 78,
    thesis: "Fertiliser demand + import supplementation",
    allocation: "NEUTRAL",
  },
  {
    ticker: "ISEC",
    company: "ICICI Securities",
    score: 74,
    thesis: "Financialization proxy — wealth mgmt tailwind",
    allocation: "NEUTRAL",
  },
  {
    ticker: "CERA",
    company: "Cera Sanitaryware",
    score: 70,
    thesis: "Premium demand buffer; cost pressure but brand moat",
    allocation: "NEUTRAL",
  },
  {
    ticker: "KAJARIACE",
    company: "Kajaria Ceramics",
    score: 68,
    thesis: "Energy risk but strong brand; wait for entry",
    allocation: "NEUTRAL",
  },
];

const EARNINGS_COLOR: Record<string, string> = {
  High: "#22C55E",
  Moderate: "#F5B942",
  Stable: "#9CA3AF",
  Weak: "#EF4444",
};

const RISK_COLOR: Record<string, string> = {
  Low: "#22C55E",
  Medium: "#F5B942",
  High: "#EF4444",
  "Very High": "#F87171",
};

export function CapitalAllocation() {
  return (
    <div className="p-6 min-h-full">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-lg font-bold text-[#E7EEF6] mb-1">
          Capital Allocation Matrix
        </h2>
        <p className="text-xs text-[#7E8A97]">
          India portfolio positioning — V3.2 Framework
        </p>
      </div>

      {/* Section 1 — Allocation Matrix */}
      <div
        className="rounded-xl overflow-hidden mb-6"
        style={{ border: "1px solid #273241" }}
      >
        <div
          className="px-4 py-3 flex items-center justify-between"
          style={{ background: "#151D27", borderBottom: "1px solid #273241" }}
        >
          <h3 className="text-sm font-bold text-[#E7EEF6]">
            Allocation Matrix
          </h3>
          <span className="text-[10px] text-[#7E8A97] font-mono">
            {ALLOCATION_MATRIX.length} themes tracked
          </span>
        </div>
        <div
          className="grid text-[10px] font-bold uppercase tracking-widest text-[#7E8A97] px-4 py-2"
          style={{
            background: "#111927",
            borderBottom: "1px solid #273241",
            gridTemplateColumns: "2fr 1fr 1fr 1fr 1.5fr",
          }}
        >
          <span>Theme</span>
          <span>Earnings</span>
          <span>Duration</span>
          <span>Risk</span>
          <span>Allocation</span>
        </div>
        {ALLOCATION_MATRIX.map((row, idx) => {
          const allocStyle = ALLOCATION_STYLE[row.allocation];
          return (
            <motion.div
              key={row.theme}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: idx * 0.04 }}
              data-ocid={`capital.item.${idx + 1}`}
              className="grid px-4 py-3"
              style={{
                background: idx % 2 === 0 ? "#0E1622" : "#0B0F14",
                borderBottom: "1px solid #273241",
                gridTemplateColumns: "2fr 1fr 1fr 1fr 1.5fr",
              }}
            >
              <span className="text-sm font-semibold text-[#E7EEF6]">
                {row.theme}
              </span>
              <span
                className="text-xs font-medium"
                style={{ color: EARNINGS_COLOR[row.earnings] ?? "#9CA3AF" }}
              >
                {row.earnings}
              </span>
              <span className="text-xs text-[#9AA6B2]">{row.duration}</span>
              <span
                className="text-xs font-medium"
                style={{ color: RISK_COLOR[row.risk] ?? "#9CA3AF" }}
              >
                {row.risk}
              </span>
              <div>
                <span
                  className="text-[11px] font-bold px-2.5 py-1 rounded"
                  style={{ background: allocStyle.bg, color: allocStyle.text }}
                >
                  {row.allocation}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Section 2 — Portfolio Stance */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {PORTFOLIO_STANCE.map((stance) => {
          const Icon = stance.icon;
          return (
            <motion.div
              key={stance.stance}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl p-4"
              style={{
                background: stance.bg,
                border: `1px solid ${stance.border}`,
              }}
            >
              <div className="flex items-center gap-2 mb-3">
                <Icon size={14} style={{ color: stance.color }} />
                <span
                  className="text-[11px] font-bold uppercase tracking-widest"
                  style={{ color: stance.color }}
                >
                  {stance.stance}
                </span>
              </div>
              <div className="space-y-1.5">
                {stance.items.map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <div
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ background: stance.color }}
                    />
                    <span className="text-xs text-[#E7EEF6]">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Section 3 — Scenario-Weighted Expected Return */}
      <div
        className="rounded-xl p-5 mb-6"
        style={{ background: "#151D27", border: "1px solid #273241" }}
      >
        <h3 className="text-sm font-bold text-[#E7EEF6] mb-4">
          Scenario-Weighted Expected Return
        </h3>
        <div className="space-y-4">
          {SCENARIOS.map((sc) => (
            <div key={sc.scenario}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span
                    className="text-xs font-bold px-2 py-0.5 rounded"
                    style={{
                      background: `${sc.barColor}20`,
                      color: sc.barColor,
                    }}
                  >
                    {sc.scenario}
                  </span>
                  <span className="text-xs text-[#9AA6B2]">
                    {sc.description}
                  </span>
                </div>
                <span
                  className="text-sm font-bold font-mono"
                  style={{ color: sc.barColor }}
                >
                  {sc.probability}%
                </span>
              </div>
              <div
                className="h-2 rounded-full overflow-hidden"
                style={{ background: "#0B0F14" }}
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${sc.probability}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="h-full rounded-full"
                  style={{ background: sc.barColor }}
                />
              </div>
              <p className="text-[11px] text-[#7E8A97] mt-1">{sc.impact}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Section 4 — Top Conviction Picks */}
      <div className="mb-6">
        <h3 className="text-sm font-bold text-[#E7EEF6] mb-4">
          Top Conviction Picks
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {STOCK_PICKS.map((pick, idx) => {
            const allocStyle = ALLOCATION_STYLE[pick.allocation];
            return (
              <motion.div
                key={pick.ticker}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                data-ocid={`capital.picks.item.${idx + 1}`}
                className="rounded-xl p-4"
                style={{
                  background: "#151D27",
                  border: "1px solid #273241",
                  borderTop: `2px solid ${allocStyle.text}`,
                }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="text-xs font-bold font-mono text-[#3B82F6]">
                      {pick.ticker}
                    </div>
                    <div className="text-sm font-semibold text-[#E7EEF6] leading-tight">
                      {pick.company}
                    </div>
                  </div>
                  <div
                    className="text-lg font-bold font-mono"
                    style={{
                      color:
                        pick.score >= 80
                          ? "#22C55E"
                          : pick.score >= 70
                            ? "#F5B942"
                            : "#9CA3AF",
                    }}
                  >
                    {pick.score}
                  </div>
                </div>
                <p className="text-[11px] text-[#9AA6B2] leading-relaxed mb-2">
                  {pick.thesis}
                </p>
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded"
                  style={{ background: allocStyle.bg, color: allocStyle.text }}
                >
                  {pick.allocation}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Section 5 — Final Verdict */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-xl p-6"
        style={{
          background: "rgba(127,29,29,0.2)",
          border: "1px solid rgba(239,68,68,0.3)",
        }}
      >
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle size={16} style={{ color: "#EF4444" }} />
          <h3
            className="text-sm font-bold uppercase tracking-wide"
            style={{ color: "#EF4444" }}
          >
            Final Verdict
          </h3>
        </div>
        <p className="text-sm font-semibold text-[#E7EEF6] leading-relaxed mb-4">
          This is <em>NOT</em> a normal slowdown. It is a{" "}
          <strong style={{ color: "#F5B942" }}>system-wide energy shock</strong>{" "}
          propagating across cost, demand, fiscal, and liquidity channels
          simultaneously.
        </p>
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#7E8A97] mb-2">
            Core Playbook
          </p>
          {[
            {
              icon: "🛡️",
              text: "Survive cost shock — build cash buffer, reduce leverage",
            },
            {
              icon: "⚡",
              text: "Own energy + agri-linked plays — pricing power sectors",
            },
            {
              icon: "🚫",
              text: "Avoid demand-sensitive weak players — no pricing power, no recovery",
            },
          ].map((item) => (
            <div key={item.text} className="flex items-start gap-2">
              <span className="text-sm">{item.icon}</span>
              <span className="text-xs text-[#9AA6B2] leading-relaxed">
                {item.text}
              </span>
            </div>
          ))}
        </div>
      </motion.div>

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
