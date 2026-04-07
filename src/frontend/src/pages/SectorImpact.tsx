import { ChevronDown, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

type Classification =
  | "Strong"
  | "Moderate"
  | "Neutral"
  | "High Risk"
  | "Structural Weak";
type Sentiment = "Positive" | "Mixed" | "Stable" | "Negative";
type Recommendation =
  | "Overweight"
  | "Moderate"
  | "Neutral"
  | "Underweight"
  | "Avoid";

interface SectorData {
  sector: string;
  classification: Classification;
  earningsImpact: Sentiment;
  earningsDetail: string;
  marginImpact: string;
  volumeImpact: string;
  pricingPower: string;
  transmissionChain: string;
  expandedNarrative: string;
  keyDataPoint: string;
  outlook: string;
  recommendation: Recommendation;
}

const CLASSIFICATION_STYLE: Record<
  Classification,
  { bg: string; text: string; border: string }
> = {
  Strong: {
    bg: "rgba(34,197,94,0.12)",
    text: "#22C55E",
    border: "rgba(34,197,94,0.3)",
  },
  Moderate: {
    bg: "rgba(245,185,66,0.12)",
    text: "#F5B942",
    border: "rgba(245,185,66,0.3)",
  },
  Neutral: {
    bg: "rgba(156,163,175,0.12)",
    text: "#9CA3AF",
    border: "rgba(156,163,175,0.3)",
  },
  "High Risk": {
    bg: "rgba(239,68,68,0.12)",
    text: "#EF4444",
    border: "rgba(239,68,68,0.3)",
  },
  "Structural Weak": {
    bg: "rgba(127,29,29,0.2)",
    text: "#F87171",
    border: "rgba(248,113,113,0.3)",
  },
};

const RECOMMENDATION_STYLE: Record<
  Recommendation,
  { bg: string; text: string }
> = {
  Overweight: { bg: "rgba(34,197,94,0.15)", text: "#22C55E" },
  Moderate: { bg: "rgba(245,185,66,0.12)", text: "#F5B942" },
  Neutral: { bg: "rgba(156,163,175,0.12)", text: "#9CA3AF" },
  Underweight: { bg: "rgba(239,68,68,0.12)", text: "#EF4444" },
  Avoid: { bg: "rgba(127,29,29,0.3)", text: "#F87171" },
};

const EARNINGS_COLOR: Record<Sentiment, string> = {
  Positive: "#22C55E",
  Mixed: "#F5B942",
  Stable: "#9CA3AF",
  Negative: "#EF4444",
};

const SECTORS: SectorData[] = [
  {
    sector: "Fertilisers",
    classification: "Strong",
    earningsImpact: "Positive",
    earningsDetail: "Gas supply ↑90%, kharif demand trigger",
    marginImpact: "Stable",
    volumeImpact: "Growing",
    pricingPower: "High",
    transmissionChain:
      "Gas allocation ↑ → Production supported → Kharif demand trigger",
    expandedNarrative:
      "Fertiliser sector is a direct beneficiary of the government's policy to prioritize gas allocation. Gas supply raised from 70–80% to 90% specifically to support domestic urea production. Urea imports of 2.5 MT are supplementing any domestic shortfall, ensuring kharif season demand is met. This sector has strong policy backstop.",
    keyDataPoint:
      "Gas allocation raised to 90%; domestic production supported against 600–700k tonne/month shortfall",
    outlook:
      "Positive for next 2 kharif cycles. Watch gas price risk and import competition.",
    recommendation: "Overweight",
  },
  {
    sector: "Private Banks",
    classification: "Strong",
    earningsImpact: "Positive",
    earningsDetail: "~14% profit growth YoY",
    marginImpact: "Stable",
    volumeImpact: "Growing",
    pricingPower: "High",
    transmissionChain:
      "Tight liquidity → CD ↑ → NIMs mixed but private stronger vs PSU",
    expandedNarrative:
      "Private banks demonstrating resilience with ~14% profit growth vs PSU banks in decline. Credit growth at 13.8% YoY driven by retail and MSME (pre-stress) segments. CD ratio at 83% — elevated but manageable for large private banks with diversified liability franchise. PSU banks facing deeper NIM compression.",
    keyDataPoint:
      "Private bank profit growth ~14% vs PSU banks declining; credit 13.8% vs deposit 10.8%",
    outlook:
      "Selective positive. Large private banks better positioned vs PSU peers. Watch MSME credit quality.",
    recommendation: "Overweight",
  },
  {
    sector: "Energy / OMCs",
    classification: "Moderate",
    earningsImpact: "Mixed",
    earningsDetail: "Margin pressure, excise offset",
    marginImpact: "Compressed",
    volumeImpact: "Stable",
    pricingPower: "Medium",
    transmissionChain:
      "Oil ↑ → Input cost ↑ → Margin pressure → Excise cut partially offsets",
    expandedNarrative:
      "OMCs facing acute margin squeeze from oil price spike. Government excise duty cuts provide partial relief but create fiscal drag. Nayara shutdown, 1,500 show-cause notices issued to distributors. Maintenance shutdowns deferred to maximize LPG output — operational strain risk. Mixed picture: upstream benefits from high oil while downstream refiners face squeeze.",
    keyDataPoint:
      "1,500 show-cause notices; 41 distributors suspended; Nayara shutdown; maintenance deferred",
    outlook:
      "Mixed 3–6 months. Monitor oil trajectory. Upstream exposure is better than downstream refining.",
    recommendation: "Neutral",
  },
  {
    sector: "Services Exports",
    classification: "Moderate",
    earningsImpact: "Positive",
    earningsDetail: "PMI 57.5, expansion for 56 months",
    marginImpact: "Stable",
    volumeImpact: "Growing",
    pricingPower: "High",
    transmissionChain:
      "INR depreciation → Export competitiveness ↑ → Revenue in USD/EUR stable",
    expandedNarrative:
      "Services sector showing remarkable resilience — PMI at 57.5 (expansion for 56 consecutive months). INR depreciation ~10% acts as tailwind for USD-denominated revenue. Input inflation is fastest in ~4 years (wage + tech costs). Employment at strongest since mid-2025. Short-term caution on input cost squeeze.",
    keyDataPoint:
      "PMI 57.5 (14-month low but still strong); input inflation fastest in ~4 years; employment at multi-year high",
    outlook:
      "Constructive medium-term. Watch input inflation impact on margins.",
    recommendation: "Moderate",
  },
  {
    sector: "Large Banks (PSU)",
    classification: "Neutral",
    earningsImpact: "Stable",
    earningsDetail: "~5% growth, PSU declining",
    marginImpact: "Mixed",
    volumeImpact: "Stable",
    pricingPower: "Medium",
    transmissionChain:
      "Liquidity tight → CD costs ↑ → NIM pressure → PSU weaker than private",
    expandedNarrative:
      "Large PSU banks facing NIM compression as liability costs rise faster than asset repricing. CD issuance surge of ₹5.27T (↑30%) reflects industry-wide liquidity stress. PSU banks' higher reliance on bulk deposits makes them more vulnerable. Overall bank profit growth at ~5% YoY, masking significant dispersion between PSU and private sector.",
    keyDataPoint:
      "CD issuance ₹5.27T ↑30%; CD rates 7.25–7.6%; CD ratio at 83% industry-wide",
    outlook: "Hold. Prefer private over PSU. Monitor NIM trajectory in Q2.",
    recommendation: "Neutral",
  },
  {
    sector: "MSMEs",
    classification: "High Risk",
    earningsImpact: "Negative",
    earningsDetail: "Jobs at risk: 3.5–8 lakh",
    marginImpact: "Collapsed",
    volumeImpact: "Falling",
    pricingPower: "None",
    transmissionChain:
      "Fuel cost ↑ → Freight ↑ → Demand ↓ → 3.5–8L jobs at risk",
    expandedNarrative:
      "MSMEs (7.89 crore enterprises, 34 crore employment) facing existential pressure from simultaneous cost shock and demand collapse. Worker attendance down 5–15%. Fuel and freight costs are primary margin killers. No pricing power to pass through. Emergency support proposal pending but no implementation yet. Banking stress likely to follow with MSME NPAs.",
    keyDataPoint:
      "7.89 cr enterprises, 34 cr employment; worker attendance ↓5–15%; 3.5–8 lakh jobs at risk",
    outlook:
      "Severely negative 0–6 months. Policy support is the only potential catalyst.",
    recommendation: "Avoid",
  },
  {
    sector: "Plastics",
    classification: "High Risk",
    earningsImpact: "Negative",
    earningsDetail: "Raw material cost ↑75%",
    marginImpact: "Collapsed (-75%)",
    volumeImpact: "Falling (shutdowns)",
    pricingPower: "None",
    transmissionChain:
      "Petrochemicals ↑75% → No pass-through → Production shutdowns",
    expandedNarrative:
      "Plastics sector is absorbing a catastrophic cost shock with zero pricing power. Raw material costs up 75%. Food container costs doubled from ₹5 to ₹10–12. Manufacturers are choosing to shut down production rather than sell at a loss. Customs duty exemption on petrochemical imports provides limited relief. Structural viability at risk for small operators.",
    keyDataPoint:
      "Food container cost doubled ₹5 → ₹10–12; raw materials ↑75%; production shutdowns ongoing",
    outlook: "Avoid. No earnings visibility until feedstock prices normalize.",
    recommendation: "Avoid",
  },
  {
    sector: "Tourism",
    classification: "High Risk",
    earningsImpact: "Negative",
    earningsDetail: "Foreign demand -70-80%",
    marginImpact: "Collapsed",
    volumeImpact: "Collapsed (-70-80%)",
    pricingPower: "None",
    transmissionChain:
      "War fear → Foreign demand -70-80% → 25 rooms → 5 occupied",
    expandedNarrative:
      "Tourism sector facing demand collapse driven by war-related geopolitical risk sentiment. Foreign tourist arrivals down 70–80%. Hotels reporting occupancy rates of 5 out of 25 rooms. Both inbound and outbound tourism affected. Small-cap tourism names have no balance sheet strength to survive prolonged downturn. Recovery timeline entirely dependent on geo-political resolution.",
    keyDataPoint:
      "Hotel occupancy: 5/25 rooms occupied; foreign demand -70-80%; cancellations across all categories",
    outlook:
      "Avoid. Recovery only on war de-escalation (Bull scenario, 20% probability).",
    recommendation: "Avoid",
  },
  {
    sector: "Manufacturing (Low Pricing Power)",
    classification: "Structural Weak",
    earningsImpact: "Negative",
    earningsDetail: "Structural margin compression",
    marginImpact: "Negative",
    volumeImpact: "Declining",
    pricingPower: "None",
    transmissionChain:
      "Input cost ↑ → Cannot pass through → Structural margin compression → Capex halt",
    expandedNarrative:
      "Low-pricing-power manufacturing faces a structural (not just cyclical) challenge. Energy cost inflation exposes the fundamental weakness: no ability to pass through input cost increases. This includes fragmented commodity manufacturers, contract manufacturers with fixed pricing, and import-competing segments. Structural margin compression leads to capex freeze, which compounds the employment and demand feedback loop.",
    keyDataPoint:
      "Structural: not cyclical. Input cost pass-through capability near zero across fragmented manufacturers.",
    outlook: "Long-term restructuring needed. No near-term recovery catalyst.",
    recommendation: "Underweight",
  },
];

const ALL_FILTERS: ("All" | Classification)[] = [
  "All",
  "Strong",
  "Moderate",
  "Neutral",
  "High Risk",
  "Structural Weak",
];

export function SectorImpact() {
  const [activeFilter, setActiveFilter] = useState<"All" | Classification>(
    "All",
  );
  const [expandedSector, setExpandedSector] = useState<string | null>(null);

  const filtered =
    activeFilter === "All"
      ? SECTORS
      : SECTORS.filter((s) => s.classification === activeFilter);

  return (
    <div className="p-6 min-h-full">
      {/* Header */}
      <div className="mb-5">
        <h2 className="text-lg font-bold text-[#E7EEF6] mb-1">
          Sector Impact Analysis
        </h2>
        <p className="text-xs text-[#7E8A97]">
          Per-sector transmission impact, earnings, and investment
          recommendation
        </p>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2 mb-5">
        {ALL_FILTERS.map((f) => {
          const isActive = activeFilter === f;
          const style =
            f === "All"
              ? { bg: "rgba(59,130,246,0.12)", text: "#3B82F6" }
              : CLASSIFICATION_STYLE[f as Classification];
          return (
            <button
              key={f}
              type="button"
              data-ocid={`sector-impact.${f.toLowerCase().replace(" ", "-")}.tab`}
              onClick={() => setActiveFilter(f)}
              className="text-xs px-3 py-1.5 rounded-full font-medium transition-all"
              style={{
                background: isActive ? style.bg : "transparent",
                color: isActive ? style.text : "#7E8A97",
                border: isActive
                  ? `1px solid ${style.text}40`
                  : "1px solid #273241",
              }}
            >
              {f}
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ border: "1px solid #273241" }}
      >
        {/* Table header */}
        <div
          className="grid text-[10px] font-bold uppercase tracking-widest text-[#7E8A97] px-4 py-3"
          style={{
            background: "#151D27",
            borderBottom: "1px solid #273241",
            gridTemplateColumns: "2fr 1fr 1.5fr 1fr 1fr 1fr 2fr",
          }}
        >
          <span>Sector</span>
          <span>Classification</span>
          <span>Earnings Impact</span>
          <span>Margin</span>
          <span>Volume</span>
          <span>Pricing Power</span>
          <span>Transmission Chain</span>
        </div>

        {/* Table rows */}
        {filtered.map((sector, idx) => {
          const isExpanded = expandedSector === sector.sector;
          const classStyle = CLASSIFICATION_STYLE[sector.classification];
          const earningsColor = EARNINGS_COLOR[sector.earningsImpact];

          return (
            <div
              key={sector.sector}
              data-ocid={`sector-impact.item.${idx + 1}`}
            >
              <button
                type="button"
                className="w-full grid px-4 py-3 text-left transition-colors cursor-pointer"
                style={{
                  background: isExpanded
                    ? "#1B2430"
                    : idx % 2 === 0
                      ? "#0E1622"
                      : "#0B0F14",
                  borderBottom: "1px solid #273241",
                  gridTemplateColumns: "2fr 1fr 1.5fr 1fr 1fr 1fr 2fr",
                }}
                onClick={() =>
                  setExpandedSector(isExpanded ? null : sector.sector)
                }
                data-ocid={`sector-impact.row.${idx + 1}`}
              >
                <div className="flex items-center gap-2">
                  {isExpanded ? (
                    <ChevronDown
                      size={12}
                      className="text-[#9AA6B2] shrink-0"
                    />
                  ) : (
                    <ChevronRight
                      size={12}
                      className="text-[#7E8A97] shrink-0"
                    />
                  )}
                  <span className="text-sm font-semibold text-[#E7EEF6]">
                    {sector.sector}
                  </span>
                </div>
                <div>
                  <span
                    className="text-[10px] font-bold px-2 py-1 rounded"
                    style={{
                      background: classStyle.bg,
                      color: classStyle.text,
                    }}
                  >
                    {sector.classification}
                  </span>
                </div>
                <div>
                  <span
                    className="text-xs font-medium"
                    style={{ color: earningsColor }}
                  >
                    {sector.earningsImpact}
                  </span>
                  <p className="text-[10px] text-[#7E8A97] mt-0.5">
                    {sector.earningsDetail}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-[#9AA6B2]">
                    {sector.marginImpact}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-[#9AA6B2]">
                    {sector.volumeImpact}
                  </span>
                </div>
                <div>
                  <span
                    className="text-[11px] font-medium"
                    style={{
                      color:
                        sector.pricingPower === "High"
                          ? "#22C55E"
                          : sector.pricingPower === "Medium"
                            ? "#F5B942"
                            : "#EF4444",
                    }}
                  >
                    {sector.pricingPower}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[#7E8A97]">
                    {sector.transmissionChain}
                  </span>
                </div>
              </button>

              {/* Expanded row */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    style={{ overflow: "hidden" }}
                  >
                    <div
                      className="px-6 py-4"
                      style={{
                        background: "#111927",
                        borderBottom: "1px solid #273241",
                      }}
                    >
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-2">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-[#7E8A97] mb-2">
                            Full Transmission Narrative
                          </p>
                          <p className="text-xs text-[#9AA6B2] leading-relaxed">
                            {sector.expandedNarrative}
                          </p>
                          <div
                            className="mt-3 p-2.5 rounded"
                            style={{
                              background: "rgba(59,130,246,0.07)",
                              border: "1px solid rgba(59,130,246,0.2)",
                            }}
                          >
                            <span className="text-[10px] font-bold text-[#3B82F6] uppercase mr-2">
                              Key Data:
                            </span>
                            <span className="text-[11px] text-[#E7EEF6]">
                              {sector.keyDataPoint}
                            </span>
                          </div>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-[#7E8A97] mb-2">
                            3–6 Month Outlook
                          </p>
                          <p className="text-xs text-[#9AA6B2] leading-relaxed mb-3">
                            {sector.outlook}
                          </p>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-[#7E8A97] mb-1">
                            Investment Stance
                          </p>
                          <span
                            className="text-sm font-bold px-3 py-1.5 rounded-lg inline-block"
                            style={{
                              background:
                                RECOMMENDATION_STYLE[sector.recommendation].bg,
                              color:
                                RECOMMENDATION_STYLE[sector.recommendation]
                                  .text,
                            }}
                          >
                            {sector.recommendation}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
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
