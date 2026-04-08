import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Loader2,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Classification, InvestmentRating, MacroCategory } from "../backend";
import type {
  DailyReport,
  MacroSignal,
  SectorRating,
  StockIdea,
} from "../backend";
import { backend } from "../backend-client";

// Cast backend to access clearAllReports which exists on the actor but may not
// yet be reflected in the generated interface typings.
const backendExt = backend as unknown as {
  clearAllReports(): Promise<void>;
};

function formatTs(ts: bigint) {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getQuarter(ts: bigint) {
  const d = new Date(Number(ts) / 1_000_000);
  const q = Math.ceil((d.getMonth() + 1) / 3);
  return `Q${q} ${d.getFullYear()}`;
}

const classColors: Record<string, string> = {
  strong: "#22C55E",
  moderate: "#F5B942",
  highRisk: "#EF4444",
  neutral: "#9CA3AF",
  structuralWeak: "#8B5CF6",
};

const classLabel: Record<string, string> = {
  strong: "STRONG",
  moderate: "MODERATE",
  highRisk: "HIGH RISK",
  neutral: "NEUTRAL",
  structuralWeak: "STRUCTURAL WEAK",
};

// ─── Sector Analysis Logic ────────────────────────────────────────────────────
function getSectorAnalysis(
  sector: string,
  classification: string,
): { benefit: string; risk: string } {
  const key = sector.toLowerCase();
  const cls = classification;

  if (key.includes("fertiliser") || key.includes("fertilizer")) {
    return {
      benefit:
        "Gas supply raised to 90% + kharif demand cycle supports volume growth — policy-backed supply normalization is a structural tailwind.",
      risk: "Any gas price spike or import disruption can compress margins rapidly; urea import dependency adds FX and logistics risk.",
    };
  }
  if (key.includes("private bank") || key.includes("private sector bank")) {
    return {
      benefit:
        "14% profit growth vs PSU decline — benefiting from MSME stress through lower competition in quality credit segments.",
      risk: "Rising CD costs squeezing NIMs; credit quality risk if MSME stress deepens into the broader SME loan book.",
    };
  }
  if (key.includes("omc") || key.includes("energy") || key.includes("oil")) {
    return {
      benefit:
        "Deferred maintenance shutdowns maximize near-term LPG output; upstream OMCs benefit from high crude spread temporarily.",
      risk: "Government-controlled pricing + excise duty pressure limits pricing power; subsidy burden escalation is a latent risk.",
    };
  }
  if (
    key.includes("services") ||
    key.includes("it export") ||
    key.includes("services export")
  ) {
    return {
      benefit:
        "INR depreciation (~10%) boosts export revenue in rupee terms; PMI at 57.5 shows sustained demand for Indian services globally.",
      risk: "Input inflation fastest in 4 years compresses margins despite revenue growth; global recession risk could dent deal pipelines.",
    };
  }
  if (
    key.includes("large bank") ||
    key.includes("psu bank") ||
    key.includes("banking")
  ) {
    return {
      benefit:
        "Credit growth at 13.8% supports loan book expansion — adequate demand for credit funding near-term.",
      risk: "Tight liquidity + CD dependence (₹5.27T issuance) raising cost of funds — NIM pressure building; PSU banks show declining profits.",
    };
  }
  if (key.includes("msme")) {
    return {
      benefit:
        "Government emergency support proposal could trigger sharp recovery if implemented quickly — 7.89 crore enterprises have policy attention.",
      risk: "Fuel + freight cost shock is existential: 3.5–8 lakh jobs at risk, worker attendance down 5–15%, no pricing power to offset.",
    };
  }
  if (key.includes("plastic")) {
    return {
      benefit:
        "Any crude oil normalization would immediately relieve raw material pressure — asymmetric upside if energy shock reverses.",
      risk: "Petrochemicals up 75%, no pricing power — food container cost doubled (₹5→₹10–12), production shutdowns accelerating.",
    };
  }
  if (key.includes("tourism")) {
    return {
      benefit:
        "Domestic tourism remains resilient; war resolution would restore foreign demand sharply — pent-up recovery could be violent.",
      risk: "Foreign demand down 70–80%, hotel occupancy collapsed (25 rooms → 5 occupied) — revenue destruction is near-total for export-facing operators.",
    };
  }
  // Fallback by classification
  if (cls === Classification.strong) {
    return {
      benefit:
        "Strong classification — pricing power or policy tailwind present; earnings visibility is above-sector average.",
      risk: "Watch for macro deterioration reversing sector tailwind — strong does not mean immune to systemic shocks.",
    };
  }
  if (cls === Classification.moderate) {
    return {
      benefit:
        "Moderate — selective opportunities exist within sector; some names show resilience amid broader weakness.",
      risk: "Execution risk and macro headwinds limit upside — stock selection critical; avoid sector-wide exposure.",
    };
  }
  if (cls === Classification.highRisk) {
    return {
      benefit:
        "Any shock reversal (policy/commodity) could trigger sharp relief rally — high risk = high beta to positive surprise.",
      risk: "High risk classification — avoid until cost structure clarity emerges; balance sheet weakness may be existential not cyclical.",
    };
  }
  return {
    benefit:
      "Neutral positioning offers stability in volatile macro — limited downside from current levels.",
    risk: "Limited upside unless macro conditions improve materially — opportunity cost vs. stronger sectors is significant.",
  };
}

// ─── Macro Assessment Points ──────────────────────────────────────────────────
function getMacroPoints(
  report: DailyReport,
): Array<{ label: string; text: string }> {
  const base = Number(report.scenarioProbs.base);
  const bear = Number(report.scenarioProbs.bear);
  const bull = Number(report.scenarioProbs.bull);
  const signals: MacroSignal[] = report.macroSignals;
  const hasCredit = signals.some((s) => s.category === MacroCategory.credit);
  const hasRegulatory = signals.some(
    (s) => s.category === MacroCategory.regulatory,
  );
  const hasHighRisk = report.sectorRatings.some(
    (s) => s.classification === Classification.highRisk,
  );

  const points: Array<{ label: string; text: string }> = [];

  // Point 1 — Scenario bias
  if (base >= 60) {
    points.push({
      label: "Scenario Bias",
      text: `Base case (${base}%) favors gradual stabilization — energy shock contained, not catastrophic. Macro trajectory supports selective deployment in quality names.`,
    });
  } else if (bear >= 20) {
    points.push({
      label: "Scenario Bias",
      text: `Elevated bear probability (${bear}%) signals systemic risk — oil >$100 scenario not off the table. Reduce cyclical exposure and hold cash buffers.`,
    });
  } else {
    points.push({
      label: "Scenario Bias",
      text: `Balanced scenario mix — Base ${base}% / Bull ${bull}% / Bear ${bear}%. No dominant narrative; stay nimble and review positioning weekly.`,
    });
  }

  // Point 2 — Liquidity
  if (hasCredit) {
    points.push({
      label: "Liquidity State",
      text: "Banking liquidity tightening — CD issuance surge (₹5.27T, +30%) signals stress in deposit funding, raising cost of capital across the system.",
    });
  } else {
    points.push({
      label: "Liquidity State",
      text: "Liquidity signals are absent from this report — monitor CD issuance trends and credit growth differential (currently 13.8% credit vs 10.8% deposits) for early stress indicators.",
    });
  }

  // Point 3 — Fiscal pressure
  if (hasRegulatory) {
    points.push({
      label: "Fiscal Pressure",
      text: "Fiscal interventions (excise/customs cuts) provide short-term inflation relief but create medium-term revenue risk — ₹1.32T FY27 loss risk is non-trivial and may crowd out capex.",
    });
  } else {
    points.push({
      label: "Fiscal Pressure",
      text: "No new regulatory signals in this report — fiscal baseline remains stressed from prior excise cuts. Monitor Q1 FY27 fiscal data for slippage confirmation.",
    });
  }

  // Point 4 — FPI flows (always)
  points.push({
    label: "FPI Flows",
    text: "FPI outflows ($13.6B March) create valuation headroom in quality stocks — but also signals foreign risk-off. Selective opportunities emerging; INR depreciation adds FX risk for unhedged positions.",
  });

  // Point 5 — Earnings divergence
  if (hasHighRisk) {
    points.push({
      label: "Earnings Divergence",
      text: "Weak balance sheets (MSMEs, Plastics, Tourism) face margin collapse — earnings divergence will widen between strong and weak sectors. Own pricing power; avoid fragmented cost-takers.",
    });
  } else {
    points.push({
      label: "Earnings Divergence",
      text: "No High Risk sectors flagged in this report — earnings compression risk is moderate, not systemic. Focus on sectors with visible volume drivers over the next 2 quarters.",
    });
  }

  // Point 6 — Bear tail risk (conditional)
  if (bear >= 15) {
    points.push({
      label: "Bear Tail Risk",
      text: `Bear scenario (${bear}%): Oil spike above $100 would trigger demand destruction across consumption sectors — reduce cyclical exposure, raise energy-infra allocation, and hedge INR depreciation risk.`,
    });
  }

  return points;
}

// ─── Stock Analysis ───────────────────────────────────────────────────────────
function getStockAnalysis(stock: StockIdea): { buy: string; caution: string } {
  const score = Number(stock.score);
  const ticker = stock.ticker;
  const company = stock.company;

  if (stock.rating === InvestmentRating.buy) {
    let theme = "sector tailwind and policy support";
    const t = ticker.toLowerCase();
    const c = company.toLowerCase();
    if (
      t.includes("chambal") ||
      c.includes("chambal") ||
      t.includes("paradeep") ||
      c.includes("paradeep") ||
      t.includes("deepak") ||
      c.includes("deepak") ||
      t.includes("gspl") ||
      c.includes("gujarat state")
    ) {
      theme =
        "gas supply normalization to 90% + kharif demand cycle — fertiliser names are policy-backed with visible volume triggers";
    } else if (t.includes("aegis") || c.includes("aegis")) {
      theme =
        "LPG infra scarcity — only 2 vessels stranded means Aegis terminal throughput remains critical; infrastructure moat is unaffected";
    } else if (t.includes("icici") || c.includes("icici securities")) {
      theme =
        "financialization of Indian savings — retail participation in capital markets remains structural regardless of near-term macro";
    } else if (
      t.includes("cera") ||
      c.includes("cera") ||
      t.includes("kajaria") ||
      c.includes("kajaria")
    ) {
      theme =
        "premium brand positioning providing partial pricing power despite input cost pressure in building materials";
    }
    return {
      buy: `Score ${score}/100. Positioned to benefit from ${theme}.`,
      caution:
        "Entry timing matters — macro shock may create better entry point before kharif/recovery cycle. Set limit orders below current market; do not chase.",
    };
  }
  if (stock.rating === InvestmentRating.hold) {
    return {
      buy: `Score ${score}/100. Hold — current positioning justified; catalyst is building but not yet confirmed in price or earnings.`,
      caution: `Score ${score} — wait for confirmation; near-term headwinds may suppress price before upside materializes. Review at next earnings cycle.`,
    };
  }
  return {
    buy: `Score ${score}/100. Sell-rated — risk-reward is unfavorable; any relief rally should be used to exit.`,
    caution: `Score ${score} — avoid; cost pressure or demand destruction risk outweighs recovery potential. Better capital deployment available elsewhere.`,
  };
}

// ─── Sector Card ──────────────────────────────────────────────────────────────
function SectorAnalysisCard({ sector }: { sector: SectorRating }) {
  const [open, setOpen] = useState(false);
  const color = classColors[sector.classification] ?? classColors.neutral;
  const label =
    classLabel[sector.classification] ?? sector.classification.toUpperCase();
  const { benefit, risk } = getSectorAnalysis(
    sector.sector,
    sector.classification,
  );

  return (
    <div
      className="rounded-lg border cursor-pointer"
      style={{ background: "#0D1520", borderColor: `${color}33` }}
    >
      <button
        type="button"
        className="flex items-center justify-between px-3 py-2 w-full text-left"
        onClick={() => setOpen((v) => !v)}
      >
        <div className="flex items-center gap-2">
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider"
            style={{
              color,
              background: `${color}20`,
              border: `1px solid ${color}44`,
            }}
          >
            {label}
          </span>
          <span className="text-xs font-semibold text-[#E7EEF6]">
            {sector.sector}
          </span>
        </div>
        {open ? (
          <ChevronUp size={12} className="text-[#7E8A97] shrink-0" />
        ) : (
          <ChevronRight size={12} className="text-[#7E8A97] shrink-0" />
        )}
      </button>
      {open && (
        <div
          className="px-3 pb-3 space-y-1.5 border-t"
          style={{ borderColor: `${color}22` }}
        >
          <div className="flex gap-2 pt-2">
            <span className="text-[#22C55E] text-sm leading-none mt-0.5">
              ●
            </span>
            <p className="text-[11px] text-[#9AA6B2] leading-relaxed">
              <span className="text-[#22C55E] font-semibold">
                WHY BENEFIT:{" "}
              </span>
              {benefit}
            </p>
          </div>
          <div className="flex gap-2">
            <span className="text-[#EF4444] text-sm leading-none mt-0.5">
              ●
            </span>
            <p className="text-[11px] text-[#9AA6B2] leading-relaxed">
              <span className="text-[#EF4444] font-semibold">WHY NOT: </span>
              {risk}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Stock Analysis Card ──────────────────────────────────────────────────────
function StockAnalysisCard({ stock }: { stock: StockIdea }) {
  const ratingColor =
    stock.rating === InvestmentRating.buy
      ? "#22C55E"
      : stock.rating === InvestmentRating.hold
        ? "#F5B942"
        : "#EF4444";
  const ratingLabel = stock.rating.toUpperCase();
  const { buy, caution } = getStockAnalysis(stock);

  return (
    <div
      className="rounded-lg border px-3 py-2.5 space-y-1.5"
      style={{ background: "#0D1520", borderColor: `${ratingColor}33` }}
    >
      <div className="flex items-center gap-2 flex-wrap">
        <span className="font-mono text-xs font-bold text-[#E7EEF6]">
          {stock.ticker}
        </span>
        {stock.company && stock.company !== stock.ticker && (
          <span className="text-[10px] text-[#7E8A97]">{stock.company}</span>
        )}
        <span
          className="text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider"
          style={{
            color: ratingColor,
            background: `${ratingColor}20`,
            border: `1px solid ${ratingColor}44`,
          }}
        >
          {ratingLabel}
        </span>
        <span
          className="font-mono text-[10px] ml-auto"
          style={{ color: ratingColor }}
        >
          {Number(stock.score)}/100
        </span>
      </div>
      <div className="flex gap-2">
        <span className="text-[#22C55E] text-sm leading-none mt-0.5">●</span>
        <p className="text-[11px] text-[#9AA6B2] leading-relaxed">
          <span className="text-[#22C55E] font-semibold">BUY CASE: </span>
          {buy}
        </p>
      </div>
      <div className="flex gap-2">
        <span className="text-[#EF4444] text-sm leading-none mt-0.5">●</span>
        <p className="text-[11px] text-[#9AA6B2] leading-relaxed">
          <span className="text-[#EF4444] font-semibold">MONITOR: </span>
          {caution}
        </p>
      </div>
    </div>
  );
}

// ─── Report Row ───────────────────────────────────────────────────────────────
function ReportRow({ report }: { report: DailyReport }) {
  const [expanded, setExpanded] = useState(false);
  const [sectorTab, setSectorTab] = useState<"sectors" | "stocks">("sectors");

  const macroPoints = getMacroPoints(report);

  return (
    <>
      <tr
        className="border-b border-[#1E2630] hover:bg-[#1B2430] transition-colors cursor-pointer"
        onClick={() => setExpanded((e) => !e)}
        onKeyDown={(ev) => ev.key === "Enter" && setExpanded((e) => !e)}
        data-ocid="reports.item.row"
      >
        <td className="py-2.5 pr-4 font-mono text-[#E7EEF6]">
          {formatTs(report.timestamp)}
        </td>
        <td className="py-2.5 pr-4 font-mono text-[#9AA6B2]">
          {report.sectorRatings.length}
        </td>
        <td className="py-2.5 pr-4 font-mono text-[#9AA6B2]">
          {report.stockIdeas.length}
        </td>
        <td className="py-2.5 pr-4 font-mono text-[#9AA6B2]">
          {report.macroSignals.length}
        </td>
        <td className="py-2.5 pr-4 text-xs">
          <span className="text-[#F5B942] font-mono">
            {Number(report.scenarioProbs.base)}%
          </span>
          <span className="text-[#7E8A97] mx-1">/</span>
          <span className="text-[#22C55E] font-mono">
            {Number(report.scenarioProbs.bull)}%
          </span>
          <span className="text-[#7E8A97] mx-1">/</span>
          <span className="text-[#EF4444] font-mono">
            {Number(report.scenarioProbs.bear)}%
          </span>
        </td>
        <td className="py-2.5">
          {expanded ? (
            <ChevronUp size={14} className="text-[#7E8A97]" />
          ) : (
            <ChevronDown size={14} className="text-[#7E8A97]" />
          )}
        </td>
      </tr>

      {expanded && (
        <tr className="border-b border-[#1E2630]">
          <td colSpan={6} className="py-4 px-1">
            <div className="space-y-5">
              {/* ── Section A: Macro Assessment ─────────────────────────── */}
              <div
                className="rounded-xl p-4"
                style={{ background: "#0B1018", border: "1px solid #1E2D3E" }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <div
                    className="text-[9px] font-black uppercase tracking-[0.15em] px-2 py-0.5 rounded"
                    style={{
                      background: "#3B82F620",
                      color: "#3B82F6",
                      border: "1px solid #3B82F640",
                    }}
                  >
                    SECTION A
                  </div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#9AA6B2]">
                    Macro Assessment — Why This Report Will / Will Not Benefit
                  </h4>
                </div>
                <ol className="space-y-2.5">
                  {macroPoints.map((pt, i) => (
                    <li key={pt.label} className="flex gap-3">
                      <span
                        className="text-[10px] font-black font-mono shrink-0 mt-0.5 w-4 text-center"
                        style={{ color: "#3B82F6" }}
                      >
                        {i + 1}.
                      </span>
                      <p className="text-[11px] leading-relaxed">
                        <span className="font-bold text-[#E7EEF6]">
                          {pt.label}:{" "}
                        </span>
                        <span className="text-[#9AA6B2]">{pt.text}</span>
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              {/* ── Sections B & C: Sector + Stock ──────────────────────── */}
              <div className="flex gap-2 border-b border-[#1E2630] pb-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSectorTab("sectors");
                  }}
                  className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded transition-colors ${
                    sectorTab === "sectors"
                      ? "text-[#E7EEF6] bg-[#1E2D3E]"
                      : "text-[#7E8A97] hover:text-[#9AA6B2]"
                  }`}
                  data-ocid="reports.sectors.tab"
                >
                  Section B — Sector Analysis ({report.sectorRatings.length})
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSectorTab("stocks");
                  }}
                  className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded transition-colors ${
                    sectorTab === "stocks"
                      ? "text-[#E7EEF6] bg-[#1E2D3E]"
                      : "text-[#7E8A97] hover:text-[#9AA6B2]"
                  }`}
                  data-ocid="reports.stocks.tab"
                >
                  Section C — Stock Analysis ({report.stockIdeas.length})
                </button>
              </div>

              {sectorTab === "sectors" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {report.sectorRatings.length === 0 ? (
                    <p className="text-[11px] text-[#7E8A97] col-span-2">
                      No sector ratings in this report.
                    </p>
                  ) : (
                    report.sectorRatings.map((s) => (
                      <SectorAnalysisCard key={s.sector} sector={s} />
                    ))
                  )}
                </div>
              )}

              {sectorTab === "stocks" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {report.stockIdeas.length === 0 ? (
                    <p className="text-[11px] text-[#7E8A97] col-span-2">
                      No stock ideas in this report.
                    </p>
                  ) : (
                    report.stockIdeas.map((s) => (
                      <StockAnalysisCard key={s.ticker} stock={s} />
                    ))
                  )}
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

// ─── Quarterly Analysis Points ────────────────────────────────────────────────
function getQuarterlyAnalysisPoints(
  qReports: DailyReport[],
  topStrong: [string, number][],
  topRisk: [string, number][],
  topStocks: [string, number][],
  topSignals: [string, number][],
): Array<{ label: string; text: string }> {
  const avgBase =
    qReports.length > 0
      ? Math.round(
          qReports.reduce((s, r) => s + Number(r.scenarioProbs.base), 0) /
            qReports.length,
        )
      : 65;
  const avgBull =
    qReports.length > 0
      ? Math.round(
          qReports.reduce((s, r) => s + Number(r.scenarioProbs.bull), 0) /
            qReports.length,
        )
      : 20;
  const avgBear =
    qReports.length > 0
      ? Math.round(
          qReports.reduce((s, r) => s + Number(r.scenarioProbs.bear), 0) /
            qReports.length,
        )
      : 15;

  const domSignal = topSignals[0]?.[0] ?? "geo";
  const domCount = topSignals[0]?.[1] ?? 0;

  const signalCategoryMap: Record<string, string> = {
    geo: "geopolitical risk and supply chain disruption",
    cost: "input cost pressure and margin compression",
    domestic: "domestic macro shifts and consumption slowdown",
    regulatory: "policy intervention and fiscal stress",
    credit: "banking liquidity tightening and credit costs",
    demand: "demand compression and volume risk",
    tech: "technology disruption and sector transformation",
  };
  const domTheme = signalCategoryMap[domSignal] ?? "macro uncertainty";

  const hasDivergence = topStrong.length > 0 && topRisk.length > 0;
  const topStock = topStocks[0]?.[0];
  const topStockCount = topStocks[0]?.[1] ?? 0;
  const topRiskSector = topRisk[0]?.[0];
  const topRiskCount = topRisk[0]?.[1] ?? 0;
  const topStrongSector = topStrong[0]?.[0];

  const points: Array<{ label: string; text: string }> = [];

  // 1. Dominant Theme
  points.push({
    label: "Dominant Theme",
    text:
      domCount > 0
        ? `This quarter was dominated by ${domSignal.toUpperCase()} signals (${domCount} occurrences) — indicating ${domTheme}. Position sizing should reflect this primary risk factor.`
        : "Signal data insufficient for this quarter — submit more reports for a richer theme analysis. Review individual report signals for context.",
  });

  // 2. Sector Divergence
  points.push({
    label: "Sector Divergence",
    text: hasDivergence
      ? `Sector divergence is HIGH — ${topStrong.length} sector(s) rated Strong vs ${topRisk.length} sector(s) flagged High Risk. Capital must concentrate in Strong/Moderate only; avoid broad index exposure.`
      : topStrong.length > 0
        ? `Sector skew is POSITIVE — ${topStrong.length} Strong sector(s) with no High Risk flags. Broader allocation permissible but macro vigilance required.`
        : topRisk.length > 0
          ? `Sector skew is NEGATIVE — ${topRisk.length} High Risk sector(s) flagged with no Strong counterbalance. Defensive positioning advised; raise cash.`
          : "Sector data insufficient for this quarter — review individual reports for sector-level detail.",
  });

  // 3. Stock Conviction
  points.push({
    label: "Stock Conviction",
    text: topStock
      ? topStockCount >= 2
        ? `Top recurring stock: ${topStock} (mentioned ${topStockCount}x) — repeat conviction signals are the strongest buy signal in this system. Sustained mentions indicate high conviction across multiple macro environments.`
        : `Top stock this quarter: ${topStock} — single mention; watch for repeat in upcoming reports before building full position.`
      : "No stock ideas found for this quarter — no conviction plays identified. Wait for next quarter's entries before deploying capital.",
  });

  // 4. Scenario Assessment
  let scenarioNote = "";
  if (avgBear >= 20) {
    scenarioNote =
      "Bear tail risk is elevated above 20% — mandatory position sizing with downside protection. Consider hedges.";
  } else if (avgBear >= 15) {
    scenarioNote =
      "Bear tail risk elevated — position sizing must account for downside. Avoid leverage.";
  } else if (avgBase >= 65) {
    scenarioNote =
      "Base case dominates — stay invested in quality names but maintain stop-losses at 10–12%.";
  } else {
    scenarioNote =
      "Mixed scenario distribution — maintain diversified exposure across Strong and Moderate sectors only.";
  }
  points.push({
    label: "Scenario Assessment",
    text: `Weighted scenario — Base ${avgBase}% / Bull ${avgBull}% / Bear ${avgBear}%. ${scenarioNote}`,
  });

  // 5. Macro Risk Warning
  points.push({
    label: "Macro Risk Warning",
    text: topRiskSector
      ? `Key risk this quarter: ${topRiskSector} flagged High Risk across ${topRiskCount} report(s) — systemic exposure signal. Do not average down in High Risk sectors; the cost structure deterioration may be structural, not cyclical.`
      : "No sectors consistently flagged High Risk this quarter — macro environment relatively stable. Monitor MSME credit stress and energy prices as leading indicators of deterioration.",
  });

  // 6. Forward Bias
  const hasFertiliser = topStrong.some(([s]) =>
    s.toLowerCase().includes("fertil"),
  );
  const hasEnergy = topStrong.some(
    ([s]) =>
      s.toLowerCase().includes("energy") || s.toLowerCase().includes("omc"),
  );
  const hasMsmeRisk = topRisk.some(([s]) => s.toLowerCase().includes("msme"));
  const hasTourismRisk = topRisk.some(([s]) =>
    s.toLowerCase().includes("tourism"),
  );
  const hasPlasticsRisk = topRisk.some(([s]) =>
    s.toLowerCase().includes("plastic"),
  );

  let forwardBias = "";
  if (hasFertiliser || hasEnergy) {
    forwardBias +=
      "Maintain energy+agri overweight heading into next quarter. ";
  }
  if (hasMsmeRisk || hasTourismRisk || hasPlasticsRisk) {
    forwardBias +=
      "Reduce cyclical and consumption exposure (MSMEs, Tourism, Plastics). ";
  }
  if (topStrongSector) {
    forwardBias += `Top conviction sector: ${topStrongSector} — consider increasing allocation ahead of next earnings cycle.`;
  }
  if (!forwardBias) {
    forwardBias =
      "Review capital allocation matrix for updated sector positioning. No dominant directional bias — wait for next report submissions before major rebalancing.";
  }

  points.push({
    label: "Forward Bias",
    text: forwardBias.trim(),
  });

  return points;
}

// ─── Main Reports Page ────────────────────────────────────────────────────────
export function Reports() {
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    backend
      .getAllReports()
      .then((all) => setReports(all))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function handleClearAll() {
    setClearing(true);
    try {
      await backendExt.clearAllReports();
      setReports([]);
      setConfirmOpen(false);
      toast.success("All reports cleared successfully.");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error occurred.";
      toast.error(`Failed to clear reports: ${msg}`);
    } finally {
      setClearing(false);
    }
  }

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 size={24} className="animate-spin text-[#3B82F6]" />
      </div>
    );

  const quarterlyMap: Record<string, DailyReport[]> = {};
  for (const r of reports) {
    const q = getQuarter(r.timestamp);
    if (!quarterlyMap[q]) quarterlyMap[q] = [];
    quarterlyMap[q].push(r);
  }

  return (
    <div className="p-5">
      {/* ── Confirm Clear Dialog ──────────────────────────────────────── */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent
          style={{ background: "#151D27", border: "1px solid #3B3040" }}
          className="sm:max-w-md"
        >
          <DialogHeader>
            <DialogTitle className="text-[#E7EEF6] flex items-center gap-2">
              <Trash2 size={18} className="text-[#EF4444]" />
              Clear All Reports
            </DialogTitle>
            <DialogDescription className="text-[#9AA6B2] text-sm pt-1">
              Are you sure you want to delete{" "}
              <span className="font-bold text-[#EF4444]">ALL</span> saved
              reports? This action{" "}
              <span className="font-bold text-[#E7EEF6]">cannot be undone</span>{" "}
              and all historical data will be permanently lost.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setConfirmOpen(false)}
              disabled={clearing}
              className="text-xs"
              style={{
                background: "transparent",
                borderColor: "#273241",
                color: "#9AA6B2",
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleClearAll}
              disabled={clearing}
              data-ocid="reports.clear_all.confirm_btn"
              className="text-xs font-bold"
              style={{
                background: "#EF444420",
                border: "1px solid #EF444460",
                color: "#EF4444",
              }}
            >
              {clearing ? (
                <>
                  <Loader2 size={13} className="animate-spin mr-1.5" />
                  Clearing…
                </>
              ) : (
                <>
                  <Trash2 size={13} className="mr-1.5" />
                  Yes, Delete All
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Tabs defaultValue="monthly">
        <div className="flex items-center justify-between mb-1">
          <TabsList
            style={{ background: "#151D27", border: "1px solid #273241" }}
          >
            <TabsTrigger
              value="monthly"
              className="text-xs"
              data-ocid="reports.monthly.tab"
            >
              Monthly Reports
            </TabsTrigger>
            <TabsTrigger
              value="quarterly"
              className="text-xs"
              data-ocid="reports.quarterly.tab"
            >
              Quarterly Summary
            </TabsTrigger>
          </TabsList>

          {reports.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmOpen(true)}
              data-ocid="reports.clear_all.btn"
              className="text-[11px] font-bold uppercase tracking-wide h-8 px-3"
              style={{
                background: "#EF444415",
                border: "1px solid #EF444440",
                color: "#EF4444",
              }}
            >
              <Trash2 size={12} className="mr-1.5" />
              Clear All
            </Button>
          )}
        </div>

        {/* ── Monthly Tab ──────────────────────────────────────────── */}
        <TabsContent value="monthly" className="mt-4">
          <div
            className="rounded-xl p-4"
            style={{ background: "#151D27", border: "1px solid #273241" }}
          >
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#9AA6B2] mb-3">
              All Reports — Expand for Full Analyst Breakdown
            </h2>
            {reports.length === 0 ? (
              <p
                className="text-[#7E8A97] text-sm"
                data-ocid="reports.empty_state"
              >
                No reports yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#273241]">
                      {[
                        "Date",
                        "Sectors",
                        "Stocks",
                        "Signals",
                        "Base/Bull/Bear",
                        "",
                      ].map((h) => (
                        <th
                          key={h}
                          className="text-left pb-2 pr-4 text-[#7E8A97] font-semibold uppercase tracking-wide text-[10px]"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((r) => (
                      <ReportRow key={String(r.id)} report={r} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>

        {/* ── Quarterly Tab ─────────────────────────────────────────── */}
        <TabsContent value="quarterly" className="mt-4 space-y-4">
          {Object.keys(quarterlyMap).length === 0 ? (
            <div
              className="rounded-xl p-4 text-center text-[#7E8A97] text-sm"
              style={{ background: "#151D27", border: "1px solid #273241" }}
              data-ocid="reports.quarterly.empty_state"
            >
              No reports yet.
            </div>
          ) : (
            Object.entries(quarterlyMap).map(([quarter, qReports]) => {
              const sectorStrong: Record<string, number> = {};
              const sectorRisk: Record<string, number> = {};
              const stockMentions: Record<string, number> = {};
              const signalCats: Record<string, number> = {};

              for (const r of qReports) {
                for (const s of r.sectorRatings) {
                  if (s.classification === Classification.strong)
                    sectorStrong[s.sector] = (sectorStrong[s.sector] || 0) + 1;
                  if (s.classification === Classification.highRisk)
                    sectorRisk[s.sector] = (sectorRisk[s.sector] || 0) + 1;
                }
                for (const st of r.stockIdeas)
                  stockMentions[st.ticker] =
                    (stockMentions[st.ticker] || 0) + 1;
                for (const sig of r.macroSignals)
                  signalCats[sig.category] =
                    (signalCats[sig.category] || 0) + 1;
              }

              const topStrong = Object.entries(sectorStrong)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3);
              const topRisk = Object.entries(sectorRisk)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3);
              const topStocks = Object.entries(stockMentions)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5);
              const topSignals = Object.entries(signalCats)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3);

              const analysisPoints = getQuarterlyAnalysisPoints(
                qReports,
                topStrong,
                topRisk,
                topStocks,
                topSignals,
              );

              return (
                <div
                  key={quarter}
                  className="rounded-xl p-4"
                  style={{ background: "#151D27", border: "1px solid #273241" }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-[#E7EEF6]">
                      {quarter}
                    </h3>
                    <span className="text-xs text-[#7E8A97]">
                      {qReports.length} report{qReports.length !== 1 ? "s" : ""}
                    </span>
                  </div>

                  {/* Existing 4-column grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#7E8A97] mb-2">
                        Top Strong Sectors
                      </div>
                      {topStrong.length === 0 ? (
                        <span className="text-[11px] text-[#7E8A97]">—</span>
                      ) : (
                        topStrong.map(([s, n]) => (
                          <div
                            key={s}
                            className="flex justify-between text-xs mb-1"
                          >
                            <span className="text-[#E7EEF6]">{s}</span>
                            <span
                              className="font-mono"
                              style={{ color: classColors.strong }}
                            >
                              {n}x
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#7E8A97] mb-2">
                        Top High Risk
                      </div>
                      {topRisk.length === 0 ? (
                        <span className="text-[11px] text-[#7E8A97]">
                          None flagged
                        </span>
                      ) : (
                        topRisk.map(([s, n]) => (
                          <div
                            key={s}
                            className="flex justify-between text-xs mb-1"
                          >
                            <span className="text-[#E7EEF6]">{s}</span>
                            <span
                              className="font-mono"
                              style={{ color: classColors.highRisk }}
                            >
                              {n}x
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#7E8A97] mb-2">
                        Top Stocks
                      </div>
                      {topStocks.length === 0 ? (
                        <span className="text-[11px] text-[#7E8A97]">—</span>
                      ) : (
                        topStocks.map(([t, n]) => (
                          <div
                            key={t}
                            className="flex justify-between text-xs mb-1"
                          >
                            <span className="font-mono text-[#E7EEF6]">
                              {t}
                            </span>
                            <span className="font-mono text-[#9AA6B2]">
                              {n}x
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#7E8A97] mb-2">
                        Signal Themes
                      </div>
                      {topSignals.length === 0 ? (
                        <span className="text-[11px] text-[#7E8A97]">—</span>
                      ) : (
                        topSignals.map(([c, n]) => (
                          <div
                            key={c}
                            className="flex justify-between text-xs mb-1"
                          >
                            <span className="uppercase text-[#9AA6B2]">
                              {c}
                            </span>
                            <span className="font-mono text-[#7E8A97]">
                              {n}x
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* ── Quarterly Analysis Points ─────────────────────── */}
                  <div
                    className="pt-4 mt-2 border-t"
                    style={{ borderColor: "#273241" }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <div
                        className="text-[9px] font-black uppercase tracking-[0.15em] px-2 py-0.5 rounded"
                        style={{
                          background: "#8B5CF620",
                          color: "#8B5CF6",
                          border: "1px solid #8B5CF640",
                        }}
                      >
                        QUARTERLY ANALYSIS
                      </div>
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#9AA6B2]">
                        Why This Quarter Will / Will Not Benefit
                      </h4>
                    </div>
                    <ol className="space-y-3">
                      {analysisPoints.map((pt, i) => (
                        <li key={pt.label} className="flex gap-3">
                          <span
                            className="text-[10px] font-black font-mono shrink-0 mt-0.5 w-4 text-center"
                            style={{ color: "#8B5CF6" }}
                          >
                            {i + 1}.
                          </span>
                          <p className="text-[11px] leading-relaxed">
                            <span className="font-bold text-[#E7EEF6]">
                              {pt.label}:{" "}
                            </span>
                            <span className="text-[#9AA6B2]">{pt.text}</span>
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              );
            })
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
