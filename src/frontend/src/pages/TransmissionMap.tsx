import { motion } from "motion/react";
import { useState } from "react";

type RiskLevel = "red" | "amber" | "green";
type Category =
  | "geo"
  | "cost"
  | "sector"
  | "earnings"
  | "valuation"
  | "flows"
  | "feedback"
  | "credit"
  | "regulatory";

interface ChainNode {
  text: string;
  category: Category;
  risk: RiskLevel;
}

interface ChainStep {
  label: string;
  nodes: ChainNode[];
}

interface Chain {
  id: string;
  label: string;
  steps: ChainStep[];
}

const RISK_COLORS: Record<RiskLevel, string> = {
  red: "#EF4444",
  amber: "#F5B942",
  green: "#22C55E",
};

const CATEGORY_COLORS: Record<Category, { bg: string; text: string }> = {
  geo: { bg: "rgba(239,68,68,0.12)", text: "#EF4444" },
  cost: { bg: "rgba(245,185,66,0.12)", text: "#F5B942" },
  sector: { bg: "rgba(59,130,246,0.12)", text: "#3B82F6" },
  earnings: { bg: "rgba(239,68,68,0.12)", text: "#EF4444" },
  valuation: { bg: "rgba(245,185,66,0.12)", text: "#F5B942" },
  flows: { bg: "rgba(139,92,246,0.12)", text: "#8B5CF6" },
  feedback: { bg: "rgba(239,68,68,0.15)", text: "#EF4444" },
  credit: { bg: "rgba(245,185,66,0.12)", text: "#F5B942" },
  regulatory: { bg: "rgba(34,197,94,0.12)", text: "#22C55E" },
};

const CHAINS: Chain[] = [
  {
    id: "chain1",
    label: "Energy Shock",
    steps: [
      {
        label: "1. TRIGGER",
        nodes: [
          { text: "West Asia War / Hormuz Risk", category: "geo", risk: "red" },
        ],
      },
      {
        label: "2. VARIABLES",
        nodes: [
          { text: "Oil ↑", category: "cost", risk: "amber" },
          { text: "LPG/LNG disruption", category: "cost", risk: "amber" },
          { text: "Freight cost ↑", category: "cost", risk: "amber" },
          { text: "INR depreciation ~10%", category: "cost", risk: "amber" },
        ],
      },
      {
        label: "3. SECTOR IMPACT",
        nodes: [
          { text: "OMCs — margin pressure", category: "sector", risk: "amber" },
          {
            text: "MSMEs — cost + demand shock",
            category: "sector",
            risk: "red",
          },
          {
            text: "Fertilisers — supply risk",
            category: "sector",
            risk: "amber",
          },
          {
            text: "Plastics — raw material inflation ↑75%",
            category: "sector",
            risk: "red",
          },
          {
            text: "Tourism — demand collapse",
            category: "sector",
            risk: "red",
          },
        ],
      },
      {
        label: "4. EARNINGS",
        nodes: [
          {
            text: "Margin compression (Plastics, MSMEs)",
            category: "earnings",
            risk: "red",
          },
          {
            text: "Volume decline (Tourism)",
            category: "earnings",
            risk: "red",
          },
          {
            text: "Stable growth (Banks, Services exports)",
            category: "earnings",
            risk: "green",
          },
          {
            text: "Government subsidy burden ↑",
            category: "earnings",
            risk: "amber",
          },
        ],
      },
      {
        label: "5. VALUATION",
        nodes: [
          {
            text: "Compression in cyclicals",
            category: "valuation",
            risk: "red",
          },
          {
            text: "Premium for defensives",
            category: "valuation",
            risk: "green",
          },
          { text: "Banking mixed", category: "valuation", risk: "amber" },
        ],
      },
      {
        label: "6. FLOWS",
        nodes: [
          {
            text: "FPI outflows $13.6B (March)",
            category: "flows",
            risk: "red",
          },
          { text: "Shift to safety sectors", category: "flows", risk: "amber" },
          {
            text: "Domestic liquidity tightening",
            category: "flows",
            risk: "red",
          },
        ],
      },
      {
        label: "7. FEEDBACK LOOP",
        nodes: [
          {
            text: "Lower earnings → capex ↓ → jobs ↓ → demand ↓ → earnings ↓",
            category: "feedback",
            risk: "red",
          },
        ],
      },
    ],
  },
  {
    id: "chain2",
    label: "Fiscal Stress",
    steps: [
      {
        label: "1. TRIGGER",
        nodes: [
          {
            text: "Excise duty cuts announced",
            category: "regulatory",
            risk: "amber",
          },
        ],
      },
      {
        label: "2. VARIABLES",
        nodes: [
          { text: "Revenue ↓ ₹1.32T risk", category: "cost", risk: "red" },
          {
            text: "Customs duty exemption (petrochemicals)",
            category: "regulatory",
            risk: "amber",
          },
        ],
      },
      {
        label: "3. SECTOR IMPACT",
        nodes: [
          { text: "OMC subsidy burden ↑", category: "sector", risk: "red" },
          { text: "Excise loss: ₹5,500 cr", category: "sector", risk: "red" },
          {
            text: "Customs loss: ₹1,800 cr",
            category: "sector",
            risk: "amber",
          },
        ],
      },
      {
        label: "4. EARNINGS",
        nodes: [
          {
            text: "Fiscal deficit ↑ (0.3% GDP slippage)",
            category: "earnings",
            risk: "red",
          },
        ],
      },
      {
        label: "5. VALUATION",
        nodes: [
          { text: "Bond yields ↑", category: "valuation", risk: "amber" },
        ],
      },
      {
        label: "6. FLOWS",
        nodes: [
          { text: "Cost of capital ↑", category: "flows", risk: "amber" },
        ],
      },
      {
        label: "7. FEEDBACK LOOP",
        nodes: [
          {
            text: "Higher borrowing costs → investment slowdown → capex ↓ → growth drag",
            category: "feedback",
            risk: "amber",
          },
        ],
      },
    ],
  },
  {
    id: "chain3",
    label: "Banking Liquidity",
    steps: [
      {
        label: "1. TRIGGER",
        nodes: [
          {
            text: "Tight banking liquidity",
            category: "credit",
            risk: "amber",
          },
        ],
      },
      {
        label: "2. VARIABLES",
        nodes: [
          {
            text: "CD issuance ₹5.27T (↑30%)",
            category: "credit",
            risk: "amber",
          },
          { text: "CD rates 7.25–7.6%", category: "credit", risk: "amber" },
          {
            text: "Credit growth 13.8% vs deposits 10.8%",
            category: "credit",
            risk: "amber",
          },
        ],
      },
      {
        label: "3. SECTOR IMPACT",
        nodes: [
          { text: "Banking — NIM pressure", category: "sector", risk: "amber" },
          {
            text: "PSU banks weaker vs private",
            category: "sector",
            risk: "amber",
          },
        ],
      },
      {
        label: "4. EARNINGS",
        nodes: [
          {
            text: "Net interest margins squeezed",
            category: "earnings",
            risk: "amber",
          },
          {
            text: "Bank profit growth ~5% YoY (PSU declining)",
            category: "earnings",
            risk: "amber",
          },
        ],
      },
      {
        label: "5. VALUATION",
        nodes: [
          {
            text: "PSU banks weaker vs private",
            category: "valuation",
            risk: "amber",
          },
        ],
      },
      {
        label: "6. FLOWS",
        nodes: [{ text: "CD ratio 83%", category: "flows", risk: "amber" }],
      },
      {
        label: "7. FEEDBACK LOOP",
        nodes: [
          {
            text: "CD dependence ↑ → funding cost ↑ → lending rate ↑ → MSME stress ↑",
            category: "feedback",
            risk: "red",
          },
        ],
      },
    ],
  },
];

const TIME_LAGS = [
  { label: "0–3M", detail: "Energy + inflation shock", color: "#EF4444" },
  { label: "3–12M", detail: "Earnings compression", color: "#F5B942" },
  {
    label: "1–3Y",
    detail: "Structural shift (ethanol, supply diversification)",
    color: "#22C55E",
  },
];

function NodeCard({ node, delay }: { node: ChainNode; delay: number }) {
  const riskColor = RISK_COLORS[node.risk];
  const catStyle = CATEGORY_COLORS[node.category];
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.25 }}
      className="rounded-md p-2.5 mb-2"
      style={{
        background: "#151D27",
        border: "1px solid #273241",
        borderLeft: `3px solid ${riskColor}`,
      }}
    >
      <p className="text-[11px] text-[#E7EEF6] leading-snug mb-1.5">
        {node.text}
      </p>
      <span
        className="inline-block text-[9px] font-bold uppercase px-1.5 py-0.5 rounded"
        style={{ background: catStyle.bg, color: catStyle.text }}
      >
        {node.category}
      </span>
    </motion.div>
  );
}

export function TransmissionMap() {
  const [activeChain, setActiveChain] = useState("chain1");
  const chain = CHAINS.find((c) => c.id === activeChain) ?? CHAINS[0];

  return (
    <div className="p-6 min-h-full">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#E7EEF6] mb-1">
              Transmission Mapping
            </h2>
            <p className="text-xs text-[#7E8A97]">
              Full causal chain — shock to feedback loop
            </p>
          </div>
          {/* Chain selector */}
          <div className="flex gap-2">
            {CHAINS.map((c) => (
              <button
                key={c.id}
                type="button"
                data-ocid={`transmission.${c.id}.tab`}
                onClick={() => setActiveChain(c.id)}
                className="px-3 py-1.5 rounded-md text-xs font-semibold transition-all"
                style={{
                  background: activeChain === c.id ? "#1B2430" : "transparent",
                  color: activeChain === c.id ? "#E7EEF6" : "#7E8A97",
                  border:
                    activeChain === c.id
                      ? "1px solid #3B82F6"
                      : "1px solid #273241",
                }}
              >
                {c.id === "chain1" ? "⚡" : c.id === "chain2" ? "📊" : "🏦"}{" "}
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Flow diagram */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-0 min-w-max">
          {chain.steps.map((step, stepIdx) => (
            <div key={step.label} className="flex items-start">
              {/* Step column */}
              <div className="w-44">
                <div className="mb-3">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-[#7E8A97]">
                    {step.label}
                  </span>
                </div>
                <div>
                  {step.nodes.map((node, nIdx) => (
                    <NodeCard
                      key={`${step.label}-${nIdx}`}
                      node={node}
                      delay={stepIdx * 0.05 + nIdx * 0.03}
                    />
                  ))}
                </div>
              </div>

              {/* Arrow connector */}
              {stepIdx < chain.steps.length - 1 && (
                <div className="flex items-start pt-6 px-1.5">
                  <div className="flex flex-col items-center">
                    <div
                      className="h-0.5 w-6"
                      style={{ background: "#273241" }}
                    />
                    <div
                      className="w-0 h-0"
                      style={{
                        borderTop: "4px solid transparent",
                        borderBottom: "4px solid transparent",
                        borderLeft: "6px solid #273241",
                        marginTop: "-3px",
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Time-lag section */}
      <div
        className="mt-6 p-4 rounded-xl"
        style={{ background: "#151D27", border: "1px solid #273241" }}
      >
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#7E8A97] mb-3">
          Time-Lag Framework
        </p>
        <div className="flex flex-wrap gap-3">
          {TIME_LAGS.map((tl) => (
            <div
              key={tl.label}
              className="flex items-center gap-2 px-3 py-2 rounded-lg"
              style={{
                background: "#0B0F14",
                border: `1px solid ${tl.color}30`,
              }}
            >
              <span
                className="text-xs font-bold font-mono"
                style={{ color: tl.color }}
              >
                {tl.label}
              </span>
              <span className="text-xs text-[#9AA6B2]">{tl.detail}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Orphan audit */}
      <div
        className="mt-4 p-3 rounded-lg flex flex-wrap gap-4"
        style={{
          background: "rgba(34,197,94,0.06)",
          border: "1px solid rgba(34,197,94,0.2)",
        }}
      >
        <span className="text-[11px] font-medium" style={{ color: "#22C55E" }}>
          ✓ Orphan Audit
        </span>
        <span className="text-[11px] text-[#9AA6B2]">
          Total signals extracted:{" "}
          <strong className="text-[#E7EEF6]">60+</strong>
        </span>
        <span className="text-[11px] text-[#9AA6B2]">
          Mapped: <strong style={{ color: "#22C55E" }}>100%</strong>
        </span>
        <span className="text-[11px] text-[#9AA6B2]">
          Unmapped impact: <strong style={{ color: "#22C55E" }}>0</strong>
        </span>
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
