import {
  Classification,
  InvestmentRating,
  MacroCategory,
  Rating,
  TrendDirection,
} from "../backend";
import type { DailyReportInput } from "../backend";

export function getSampleReports(): DailyReportInput[] {
  return [
    {
      rawText: `MARKET INTELLIGENCE REPORT - Day 1

SECTOR OUTLOOK:
- Technology: STRONG - AI momentum strong, IT exports benefiting from INR depreciation. Trend: UP
- Financials: MODERATE - Credit growth stable at 15%, margins under mild pressure. Sideways.
- Energy: MODERATE - Crude at $83, domestic refiners neutral. Mixed signals.
- Healthcare: STRONG - Pharma exports rising, US FDA clearances positive. Trend: UP
- Consumer Staples: NEUTRAL - FMCG volume growth muted, rural demand recovering slowly.
- Materials: HIGH RISK - Steel overcapacity in China, domestic spreads compressed. Avoid.
- Industrials: MODERATE - Capex cycle intact, order books healthy but execution risk.
- IT: STRONG - Deal wins accelerating, margin guidance improved.

STOCK IDEAS:
- RELIANCE: BUY, Score: 82, Target: 3200. Jio retail synergy unlocking.
- INFY: BUY, Score: 78, Target: 1850. Deal pipeline strong.
- HDFCBANK: HOLD, Score: 65, Target: 1800. NIM compression headwinds.
- TATASTEEL: SELL, Score: 28, Target: 110. China demand weak.
- SUNPHARMA: BUY, Score: 75, Target: 1950. US specialty pipeline strong.

MACRO SIGNALS:
GEO: Middle East tensions elevated, oil supply disruption risk remains.
DOMESTIC: RBI policy hold expected, liquidity improving post-advance tax outflows.
CREDIT: Corporate bond spreads stable, yield curve steepening.
COST: Commodity inflation easing, crude marginally lower. Input cost tailwinds.
DEMAND: Urban consumption resilient, rural recovery gradual.

SCENARIO PROBABILITIES:
Base: 65%, Bull: 20%, Bear: 15%

KEY DATA:
Crude: $83
USD/INR: 83.2
Nifty: 24,800
Repo Rate: 6.5%`,
      sectorRatings: [
        {
          sector: "Technology",
          classification: Classification.strong,
          score: 85n,
          trend: TrendDirection.up,
        },
        {
          sector: "Financials",
          classification: Classification.moderate,
          score: 60n,
          trend: TrendDirection.flat,
        },
        {
          sector: "Energy",
          classification: Classification.moderate,
          score: 55n,
          trend: TrendDirection.flat,
        },
        {
          sector: "Healthcare",
          classification: Classification.strong,
          score: 80n,
          trend: TrendDirection.up,
        },
        {
          sector: "Consumer Staples",
          classification: Classification.neutral,
          score: 40n,
          trend: TrendDirection.flat,
        },
        {
          sector: "Materials",
          classification: Classification.highRisk,
          score: 18n,
          trend: TrendDirection.down,
        },
        {
          sector: "Industrials",
          classification: Classification.moderate,
          score: 58n,
          trend: TrendDirection.flat,
        },
        {
          sector: "IT",
          classification: Classification.strong,
          score: 82n,
          trend: TrendDirection.up,
        },
      ],
      stockIdeas: [
        {
          ticker: "RELIANCE",
          company: "Reliance Industries",
          rating: InvestmentRating.buy,
          score: 82n,
          targetPrice: 3200,
        },
        {
          ticker: "INFY",
          company: "Infosys",
          rating: InvestmentRating.buy,
          score: 78n,
          targetPrice: 1850,
        },
        {
          ticker: "HDFCBANK",
          company: "HDFC Bank",
          rating: InvestmentRating.hold,
          score: 65n,
          targetPrice: 1800,
        },
        {
          ticker: "TATASTEEL",
          company: "Tata Steel",
          rating: InvestmentRating.sell,
          score: 28n,
          targetPrice: 110,
        },
        {
          ticker: "SUNPHARMA",
          company: "Sun Pharma",
          rating: InvestmentRating.buy,
          score: 75n,
          targetPrice: 1950,
        },
      ],
      macroSignals: [
        {
          category: MacroCategory.geo,
          detail:
            "Middle East tensions elevated, oil supply disruption risk remains",
          impact: "Negative",
        },
        {
          category: MacroCategory.domestic,
          detail:
            "RBI policy hold expected, liquidity improving post-advance tax outflows",
          impact: "Positive",
        },
        {
          category: MacroCategory.credit,
          detail:
            "Corporate bond spreads stable, yield curve steepening modestly",
          impact: "Neutral",
        },
        {
          category: MacroCategory.cost,
          detail:
            "Commodity inflation easing, crude marginally lower, input cost tailwinds",
          impact: "Positive",
        },
        {
          category: MacroCategory.demand,
          detail:
            "Urban consumption resilient, rural recovery gradual and uneven",
          impact: "Neutral",
        },
      ],
      scenarioProbs: { base: 65n, bull: 20n, bear: 15n },
      keyDataPoints: [
        { key: "Crude", value: "$83/bbl" },
        { key: "USD/INR", value: "83.2" },
        { key: "Nifty", value: "24,800" },
        { key: "Repo Rate", value: "6.5%" },
      ],
      capThemes: [
        {
          theme: "Quality",
          earningsRating: Rating.positive,
          durationRating: Rating.neutral,
          riskRating: Rating.neutral,
          allocationRating: Rating.positive,
        },
        {
          theme: "Momentum",
          earningsRating: Rating.positive,
          durationRating: Rating.neutral,
          riskRating: Rating.positive,
          allocationRating: Rating.positive,
        },
        {
          theme: "Defensive",
          earningsRating: Rating.neutral,
          durationRating: Rating.positive,
          riskRating: Rating.positive,
          allocationRating: Rating.neutral,
        },
      ],
    },
    {
      rawText: `MARKET INTELLIGENCE REPORT - Day 2

SECTOR OUTLOOK:
- Technology: STRONG - Cloud adoption accelerating, margin expansion visible.
- Financials: HIGH RISK - NPA concerns rising in MFI segment, rate cut hopes fade.
- Energy: STRONG - Crude rally to $86, PSU oil companies benefiting.
- Healthcare: MODERATE - Domestic formulations stable, US pricing pressure.
- Consumer Staples: MODERATE - Pre-festive stocking beginning, moderate growth.
- Materials: HIGH RISK - Global steel dumps, anti-dumping duty relief unclear.
- Industrials: STRONG - Defence orders strong, railways capex intact.
- IT: MODERATE - Deal conversions slow, pricing headwinds from US.

STOCK IDEAS:
- RELIANCE: BUY, Score: 85, Target: 3300. Upstream segment surprise.
- INFY: HOLD, Score: 68, Target: 1800. Cautious tone on guidance.
- HDFCBANK: HOLD, Score: 62, Target: 1750. Provisioning drag.
- TATASTEEL: SELL, Score: 22, Target: 100. No near-term catalyst.
- SUNPHARMA: BUY, Score: 80, Target: 2050. Strong Q2 visibility.
- ONGC: BUY, Score: 72, Target: 260. Crude tailwind.

MACRO SIGNALS:
GEO: US election uncertainty creating EM outflows, FII selling elevated.
CREDIT: Yield spreads widening slightly in AA-segment corporate bonds.
DOMESTIC: GST collections at 1.87 lakh crore, fiscal position strong.
TECH: AI capex supercycle intact, semiconductor demand surging globally.
REGULATORY: SEBI tightening F&O rules, retail participation to moderate.

SCENARIO PROBABILITIES:
Base: 60%, Bull: 25%, Bear: 15%

KEY DATA:
Crude: $86/bbl
USD/INR: 83.7
Nifty: 24,400
Repo Rate: 6.5%`,
      sectorRatings: [
        {
          sector: "Technology",
          classification: Classification.strong,
          score: 88n,
          trend: TrendDirection.up,
        },
        {
          sector: "Financials",
          classification: Classification.highRisk,
          score: 25n,
          trend: TrendDirection.down,
        },
        {
          sector: "Energy",
          classification: Classification.strong,
          score: 78n,
          trend: TrendDirection.up,
        },
        {
          sector: "Healthcare",
          classification: Classification.moderate,
          score: 58n,
          trend: TrendDirection.flat,
        },
        {
          sector: "Consumer Staples",
          classification: Classification.moderate,
          score: 55n,
          trend: TrendDirection.up,
        },
        {
          sector: "Materials",
          classification: Classification.highRisk,
          score: 15n,
          trend: TrendDirection.down,
        },
        {
          sector: "Industrials",
          classification: Classification.strong,
          score: 80n,
          trend: TrendDirection.up,
        },
        {
          sector: "IT",
          classification: Classification.moderate,
          score: 55n,
          trend: TrendDirection.down,
        },
      ],
      stockIdeas: [
        {
          ticker: "RELIANCE",
          company: "Reliance Industries",
          rating: InvestmentRating.buy,
          score: 85n,
          targetPrice: 3300,
        },
        {
          ticker: "INFY",
          company: "Infosys",
          rating: InvestmentRating.hold,
          score: 68n,
          targetPrice: 1800,
        },
        {
          ticker: "HDFCBANK",
          company: "HDFC Bank",
          rating: InvestmentRating.hold,
          score: 62n,
          targetPrice: 1750,
        },
        {
          ticker: "TATASTEEL",
          company: "Tata Steel",
          rating: InvestmentRating.sell,
          score: 22n,
          targetPrice: 100,
        },
        {
          ticker: "SUNPHARMA",
          company: "Sun Pharma",
          rating: InvestmentRating.buy,
          score: 80n,
          targetPrice: 2050,
        },
        {
          ticker: "ONGC",
          company: "ONGC",
          rating: InvestmentRating.buy,
          score: 72n,
          targetPrice: 260,
        },
      ],
      macroSignals: [
        {
          category: MacroCategory.geo,
          detail:
            "US election uncertainty creating EM outflows, FII selling elevated",
          impact: "Negative",
        },
        {
          category: MacroCategory.credit,
          detail:
            "Yield spreads widening slightly in AA-segment corporate bonds",
          impact: "Negative",
        },
        {
          category: MacroCategory.domestic,
          detail:
            "GST collections at 1.87 lakh crore, fiscal position strong and supportive",
          impact: "Positive",
        },
        {
          category: MacroCategory.tech,
          detail:
            "AI capex supercycle intact, semiconductor demand surging globally",
          impact: "Positive",
        },
        {
          category: MacroCategory.regulatory,
          detail:
            "SEBI tightening F&O rules, retail participation expected to moderate",
          impact: "Negative",
        },
      ],
      scenarioProbs: { base: 60n, bull: 25n, bear: 15n },
      keyDataPoints: [
        { key: "Crude", value: "$86/bbl" },
        { key: "USD/INR", value: "83.7" },
        { key: "Nifty", value: "24,400" },
        { key: "Repo Rate", value: "6.5%" },
      ],
      capThemes: [
        {
          theme: "Momentum",
          earningsRating: Rating.positive,
          durationRating: Rating.neutral,
          riskRating: Rating.neutral,
          allocationRating: Rating.positive,
        },
        {
          theme: "Cyclical",
          earningsRating: Rating.positive,
          durationRating: Rating.negative,
          riskRating: Rating.negative,
          allocationRating: Rating.neutral,
        },
      ],
    },
    {
      rawText: `MARKET INTELLIGENCE REPORT - Day 3

SECTOR OUTLOOK:
- Technology: MODERATE - Margin pressure from wage hikes, demand recovery slow.
- Financials: MODERATE - Deposit cost normalization, credit growth 14%.
- Energy: MODERATE - Crude stabilizing at $82, refining margins compressed.
- Healthcare: STRONG - CRAMS demand strong, MNC pharma re-rating happening.
- Consumer Staples: STRONG - Rural recovery confirmed by FMCG volume data. Benefiting.
- Materials: NEUTRAL - Anti-dumping duties proposed, await clarity.
- Industrials: MODERATE - Order intake healthy but working capital stretched.
- Real Estate: STRONG - Luxury housing demand strong, NCR and Mumbai outperforming.

STOCK IDEAS:
- RELIANCE: BUY, Score: 80, Target: 3150. Steady compounder.
- INFY: BUY, Score: 76, Target: 1900. AI-led deals gaining traction.
- HDFCBANK: BUY, Score: 72, Target: 1900. Valuation comfort, re-rating.
- SUNPHARMA: BUY, Score: 82, Target: 2100. Consistent outperformer.
- NESTLEIND: HOLD, Score: 58, Target: 2400. Volume growth muted.
- TITAN: BUY, Score: 75, Target: 3800. Wedding season tailwind.

MACRO SIGNALS:
DOMESTIC: India PMI manufacturing at 57.5, expansion robust and broad-based.
DEMAND: Auto sales October +12% YoY, festive demand sustained strongly.
GEO: China stimulus announcement positive for global risk appetite.
COST: FMCG input costs declining, gross margin expansion expected Q3.
CREDIT: RBI infusing liquidity via OMO, 10Y yield softening to 6.85%.

SCENARIO PROBABILITIES:
Base: 65%, Bull: 25%, Bear: 10%

KEY DATA:
Crude: $82/bbl
USD/INR: 83.5
Nifty: 25,100
Auto Sales: +12% YoY`,
      sectorRatings: [
        {
          sector: "Technology",
          classification: Classification.moderate,
          score: 55n,
          trend: TrendDirection.down,
        },
        {
          sector: "Financials",
          classification: Classification.moderate,
          score: 60n,
          trend: TrendDirection.up,
        },
        {
          sector: "Energy",
          classification: Classification.moderate,
          score: 52n,
          trend: TrendDirection.down,
        },
        {
          sector: "Healthcare",
          classification: Classification.strong,
          score: 82n,
          trend: TrendDirection.up,
        },
        {
          sector: "Consumer Staples",
          classification: Classification.strong,
          score: 78n,
          trend: TrendDirection.up,
        },
        {
          sector: "Materials",
          classification: Classification.neutral,
          score: 42n,
          trend: TrendDirection.up,
        },
        {
          sector: "Industrials",
          classification: Classification.moderate,
          score: 58n,
          trend: TrendDirection.flat,
        },
        {
          sector: "Real Estate",
          classification: Classification.strong,
          score: 80n,
          trend: TrendDirection.up,
        },
      ],
      stockIdeas: [
        {
          ticker: "RELIANCE",
          company: "Reliance Industries",
          rating: InvestmentRating.buy,
          score: 80n,
          targetPrice: 3150,
        },
        {
          ticker: "INFY",
          company: "Infosys",
          rating: InvestmentRating.buy,
          score: 76n,
          targetPrice: 1900,
        },
        {
          ticker: "HDFCBANK",
          company: "HDFC Bank",
          rating: InvestmentRating.buy,
          score: 72n,
          targetPrice: 1900,
        },
        {
          ticker: "SUNPHARMA",
          company: "Sun Pharma",
          rating: InvestmentRating.buy,
          score: 82n,
          targetPrice: 2100,
        },
        {
          ticker: "NESTLEIND",
          company: "Nestle India",
          rating: InvestmentRating.hold,
          score: 58n,
          targetPrice: 2400,
        },
        {
          ticker: "TITAN",
          company: "Titan Company",
          rating: InvestmentRating.buy,
          score: 75n,
          targetPrice: 3800,
        },
      ],
      macroSignals: [
        {
          category: MacroCategory.domestic,
          detail:
            "India PMI manufacturing at 57.5, expansion robust and broad-based",
          impact: "Positive",
        },
        {
          category: MacroCategory.demand,
          detail:
            "Auto sales October +12% YoY, festive demand sustained strongly",
          impact: "Positive",
        },
        {
          category: MacroCategory.geo,
          detail:
            "China stimulus announcement positive for global risk appetite broadly",
          impact: "Positive",
        },
        {
          category: MacroCategory.cost,
          detail:
            "FMCG input costs declining, gross margin expansion expected in Q3",
          impact: "Positive",
        },
        {
          category: MacroCategory.credit,
          detail:
            "RBI infusing liquidity via OMO, 10Y yield softening to 6.85%",
          impact: "Positive",
        },
      ],
      scenarioProbs: { base: 65n, bull: 25n, bear: 10n },
      keyDataPoints: [
        { key: "Crude", value: "$82/bbl" },
        { key: "USD/INR", value: "83.5" },
        { key: "Nifty", value: "25,100" },
        { key: "Auto Sales", value: "+12% YoY" },
      ],
      capThemes: [
        {
          theme: "Quality",
          earningsRating: Rating.positive,
          durationRating: Rating.neutral,
          riskRating: Rating.positive,
          allocationRating: Rating.positive,
        },
        {
          theme: "Growth",
          earningsRating: Rating.positive,
          durationRating: Rating.neutral,
          riskRating: Rating.neutral,
          allocationRating: Rating.positive,
        },
        {
          theme: "Defensive",
          earningsRating: Rating.neutral,
          durationRating: Rating.positive,
          riskRating: Rating.positive,
          allocationRating: Rating.neutral,
        },
      ],
    },
  ];
}
