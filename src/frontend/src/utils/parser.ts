import {
  Classification,
  InvestmentRating,
  MacroCategory,
  Rating,
  TrendDirection,
} from "../backend";
import type { DailyReportInput } from "../backend";

export function parseMarketText(text: string): DailyReportInput {
  if (!text || text.trim().length === 0) {
    return emptyReport(text);
  }

  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const lowerText = text.toLowerCase();

  const sectors = parseSectors(lines);
  const stocks = parseStocks(lines);
  const signals = parseSignals(lines);
  const scenarios = parseScenarios(lowerText);
  const keyDataPoints = parseKeyDataPoints(lines);
  const themes = parseThemes(lines);

  return {
    rawText: text,
    sectorRatings: sectors,
    stockIdeas: stocks,
    macroSignals: signals,
    scenarioProbs: scenarios,
    keyDataPoints,
    capThemes: themes,
  };
}

function emptyReport(rawText: string): DailyReportInput {
  return {
    rawText,
    sectorRatings: [],
    stockIdeas: [],
    macroSignals: [],
    scenarioProbs: { base: 65n, bull: 20n, bear: 15n },
    keyDataPoints: [],
    capThemes: [],
  };
}

const SECTOR_KEYWORDS: Record<string, string[]> = {
  Technology: [
    "technology",
    "tech",
    "software",
    "hardware",
    "semiconductor",
    "it sector",
    "information technology",
  ],
  Financials: [
    "financials",
    "finance",
    "financial sector",
    "large banks",
    "banking sector",
    "nbfc",
    "insurance",
    "fintech",
  ],
  "Private Banks": [
    "private banks",
    "private bank",
    "select private",
    "private sector bank",
  ],
  "PSU Banks": [
    "psu banks",
    "psu bank",
    "public sector bank",
    "sbi",
    "bank of baroda",
    "pnb",
  ],
  Energy: [
    "energy security",
    "energy infra",
    "energy sector",
    "power generation",
    "renewable",
  ],
  "Oil & Gas / OMCs": [
    "omcs",
    "omc",
    "oil marketing",
    "oil & gas",
    "oil and gas",
    "petroleum",
    "crude",
    "lpg",
    "lng",
    "refinery",
    "upstream",
  ],
  Fertilisers: [
    "fertiliser",
    "fertilizer",
    "fertilisers",
    "fertilizers",
    "urea",
    "agri-linked",
    "agri linked",
  ],
  Plastics: [
    "plastics",
    "plastic",
    "petrochemical",
    "petrochemicals",
    "polymer",
    "food container",
  ],
  MSMEs: [
    "msme",
    "msmes",
    "micro",
    "small and medium",
    "small enterprises",
    "sme",
  ],
  Tourism: [
    "tourism",
    "hotel",
    "hospitality",
    "travel",
    "foreign demand",
    "tourists",
  ],
  Healthcare: [
    "healthcare",
    "pharma",
    "pharmaceutical",
    "hospital",
    "biotech",
    "medical",
    "health",
  ],
  "Consumer Staples": [
    "consumer staples",
    "fmcg",
    "consumer goods",
    "beverage",
    "household",
  ],
  "Consumer Discretionary": [
    "consumer discretionary",
    "retail",
    "automobile",
    "luxury",
    "apparel",
    "consumption cyclical",
  ],
  Auto: ["auto", "automotive", "ev", "vehicle", "maruti", "tata motors"],
  Materials: [
    "materials",
    "steel",
    "metals",
    "mining",
    "chemicals",
    "cement",
    "commodity",
  ],
  Industrials: [
    "industrials",
    "industrial",
    "infrastructure",
    "capital goods",
    "engineering",
  ],
  Manufacturing: [
    "manufacturing",
    "low pricing power manufacturing",
    "structural weak",
  ],
  Utilities: [
    "utilities",
    "utility",
    "electricity",
    "water",
    "gas distribution",
  ],
  "Real Estate": ["real estate", "realty", "property", "reit", "housing"],
  Communication: [
    "communication",
    "telecom",
    "media",
    "broadcasting",
    "internet services",
  ],
  "Services Exports": [
    "services export",
    "services exports",
    "export demand",
    "it exports",
    "software exports",
  ],
  Ethanol: ["ethanol", "sugar", "ethanol blending"],
};

// Section headings that set the classification context for lines that follow
const SECTION_HEADING_CLASSIFICATIONS: Array<{
  patterns: RegExp[];
  cls: Classification;
}> = [
  {
    patterns: [
      /^#{1,4}\s*(strong|winner|winners|overweight|bullish|top pick|outperform)/i,
      /^\*{0,2}(strong|winner|winners|overweight|bullish|outperform)\*{0,2}\s*[:\-]?$/i,
      /strong\s*[:\-]/i,
      /^winners?\s*[:\-]/i,
    ],
    cls: Classification.strong,
  },
  {
    patterns: [
      /^#{1,4}\s*(moderate|selective|mixed|cautious)/i,
      /^\*{0,2}(moderate|selective|mixed|cautious)\*{0,2}\s*[:\-]?$/i,
      /moderate\s*[:\-]/i,
    ],
    cls: Classification.moderate,
  },
  {
    patterns: [
      /^#{1,4}\s*(neutral|large banks|stable)/i,
      /^\*{0,2}neutral\*{0,2}\s*[:\-]?$/i,
      /^neutral\s*[:\-]/i,
    ],
    cls: Classification.neutral,
  },
  {
    patterns: [
      /^#{1,4}\s*(high risk|highrisk|avoid|loser|losers|underweight|bearish|underperform|weak|structural weak)/i,
      /^\*{0,2}(high risk|avoid|underweight|bearish|loser|losers|structural weak)\*{0,2}\s*[:\-]?$/i,
      /high risk\s*[:\-]/i,
      /avoid\s*[\/\s]*no ideas?/i,
    ],
    cls: Classification.highRisk,
  },
];

// Detect if a line is a classification section heading
function detectSectionClassification(line: string): Classification | null {
  for (const entry of SECTION_HEADING_CLASSIFICATIONS) {
    for (const pattern of entry.patterns) {
      if (pattern.test(line)) return entry.cls;
    }
  }
  return null;
}

// Detect inline classification from a single line
function detectInlineClassification(lower: string): Classification | null {
  const INLINE_KEYWORDS: Array<[string, Classification]> = [
    ["high risk", Classification.highRisk],
    ["highrisk", Classification.highRisk],
    ["avoid", Classification.highRisk],
    ["underperform", Classification.highRisk],
    ["bearish", Classification.highRisk],
    ["strong", Classification.strong],
    ["benefiting", Classification.strong],
    ["outperform", Classification.strong],
    ["bullish", Classification.strong],
    ["overweight", Classification.strong],
    ["moderate", Classification.moderate],
    ["neutral", Classification.neutral],
    ["sideways", Classification.neutral],
  ];
  for (const [kw, cls] of INLINE_KEYWORDS) {
    if (lower.includes(kw)) return cls;
  }
  return null;
}

function classificationToScore(cls: Classification): bigint {
  if (cls === Classification.strong) return 85n;
  if (cls === Classification.moderate) return 60n;
  if (cls === Classification.highRisk) return 20n;
  return 40n;
}

function parseSectors(lines: string[]) {
  const found: DailyReportInput["sectorRatings"] = [];
  const seenSectors = new Set<string>();

  // Track current section context
  let contextClassification: Classification | null = null;
  // Reset context when we hit a new top-level section unrelated to sector ratings
  const CONTEXT_RESET_PATTERNS = [
    /^#{1,3}\s*(step|macro|signal|policy|liquidity|supply|demand|stock ideas|capital allocation|scenario|industry|feedback|time.lag|key trend|dominant|final|orphan|transmission|fiscal|flow)/i,
  ];

  for (const line of lines) {
    const lower = line.toLowerCase();

    // Check if this line resets context (entering a new major unrelated section)
    const resetsContext = CONTEXT_RESET_PATTERNS.some((p) => p.test(line));
    if (resetsContext) {
      contextClassification = null;
    }

    // Check if this line sets a new classification context
    const sectionCls = detectSectionClassification(line);
    if (sectionCls !== null) {
      contextClassification = sectionCls;
      // Don't try to match sectors on pure heading lines
      continue;
    }

    // Try to match a sector on this line
    for (const [sectorName, keywords] of Object.entries(SECTOR_KEYWORDS)) {
      if (seenSectors.has(sectorName)) continue;
      if (!keywords.some((kw) => lower.includes(kw))) continue;

      // Determine classification: inline first, then section context, then neutral
      const inlineCls = detectInlineClassification(lower);
      const classification =
        inlineCls ?? contextClassification ?? Classification.neutral;
      const score = classificationToScore(classification);

      let trend = TrendDirection.flat;
      if (/up|rising|improving|upgrade|momentum/i.test(line))
        trend = TrendDirection.up;
      else if (/down|falling|declining|downgrade|weak/i.test(line))
        trend = TrendDirection.down;

      found.push({ sector: sectorName, classification, score, trend });
      seenSectors.add(sectorName);
    }
  }

  return found;
}

function parseStocks(lines: string[]) {
  const found: DailyReportInput["stockIdeas"] = [];
  const seen = new Set<string>();

  // Named company patterns (expanded for Indian small/mid caps)
  const namedCompanyPatterns: Array<[RegExp, string, string]> = [
    [/\bChambal Fertilisers?\b/i, "CHAMBLFERT", "Chambal Fertilisers"],
    [/\bParadeep Phosphates?\b/i, "PARADEEP", "Paradeep Phosphates"],
    [/\bGujarat State Petronet\b/i, "GSPL", "Gujarat State Petronet"],
    [/\bAegis Logistics\b/i, "AEGISLOG", "Aegis Logistics"],
    [/\bDeepack Fertilisers?\b/i, "DEEPAKFERT", "Deepak Fertilisers"],
    [/\bICICI Securities\b/i, "ISEC", "ICICI Securities"],
    [/\bCera Sanitaryware\b/i, "CERA", "Cera Sanitaryware"],
    [/\bKajaria Ceramics\b/i, "KAJARIACE", "Kajaria Ceramics"],
    [/\bReliance Industries\b/i, "RELIANCE", "Reliance Industries"],
    [/\bInfosys\b/i, "INFY", "Infosys"],
    [/\bTCS\b/i, "TCS", "Tata Consultancy"],
    [/\bHDFC Bank\b/i, "HDFCBANK", "HDFC Bank"],
    [/\bICICI Bank\b/i, "ICICIBANK", "ICICI Bank"],
    [/\bTata Steel\b/i, "TATASTEEL", "Tata Steel"],
    [/\bWipro\b/i, "WIPRO", "Wipro"],
    [/\bSun Pharma\b/i, "SUNPHARMA", "Sun Pharma"],
    [/\bONGC\b/i, "ONGC", "ONGC"],
    [/\bBajaj Finance\b/i, "BAJFINANCE", "Bajaj Finance"],
    [/\bSBI\b|\bState Bank of India\b/i, "SBIN", "State Bank of India"],
    [/\bMaruti Suzuki\b/i, "MARUTI", "Maruti Suzuki"],
    [/\bHindalco\b/i, "HINDALCO", "Hindalco"],
    [/\bTitan\b/i, "TITAN", "Titan Company"],
    [/\bHCL Tech\b/i, "HCLTECH", "HCL Technologies"],
    [/\bKotak Bank\b/i, "KOTAKBANK", "Kotak Bank"],
    [/\bNestle India\b/i, "NESTLEIND", "Nestle India"],
  ];

  const tickerPattern =
    /\$([A-Z]{2,6})|\b([A-Z]{2,6})\.NS\b|\b([A-Z]{2,6}):\s/g;

  const knownCompanies: Record<string, string> = {
    RELIANCE: "Reliance Industries",
    INFY: "Infosys",
    TCS: "Tata Consultancy",
    HDFCBANK: "HDFC Bank",
    ICICIBANK: "ICICI Bank",
    TATASTEEL: "Tata Steel",
    WIPRO: "Wipro",
    SUNPHARMA: "Sun Pharma",
    ONGC: "ONGC",
    BAJFINANCE: "Bajaj Finance",
    SBIN: "State Bank of India",
    MARUTI: "Maruti Suzuki",
    HINDALCO: "Hindalco",
    TITAN: "Titan Company",
    HCLTECH: "HCL Technologies",
    KOTAKBANK: "Kotak Bank",
    NESTLEIND: "Nestle India",
    NVDA: "NVIDIA",
    AAPL: "Apple",
    MSFT: "Microsoft",
    GOOGL: "Alphabet",
  };

  // Context tracking for stock sections
  let currentRatingContext: InvestmentRating = InvestmentRating.hold;
  const STRONG_SECTION =
    /^#{1,4}\s*(strong|buy|conviction|top pick|overweight)/i;
  const MODERATE_SECTION = /^#{1,4}\s*(moderate|hold|neutral)/i;
  const AVOID_SECTION = /^#{1,4}\s*(avoid|sell|high risk|weak)/i;

  for (const line of lines) {
    if (STRONG_SECTION.test(line)) {
      currentRatingContext = InvestmentRating.buy;
      continue;
    }
    if (MODERATE_SECTION.test(line)) {
      currentRatingContext = InvestmentRating.hold;
      continue;
    }
    if (AVOID_SECTION.test(line)) {
      currentRatingContext = InvestmentRating.sell;
      continue;
    }

    const lowerLine = line.toLowerCase();
    const avoidLine = /\bavoid\b|\bno ideas?\b/.test(lowerLine);

    // Try named company patterns first
    for (const [pattern, ticker, company] of namedCompanyPatterns) {
      if (!pattern.test(line)) continue;
      if (seen.has(ticker)) continue;

      let rating: InvestmentRating;
      if (/\bbuy\b|\baccumulate\b|\bbullish\b/i.test(line))
        rating = InvestmentRating.buy;
      else if (/\bsell\b|\bavoid\b|\bexit\b|\bbearish\b/i.test(line))
        rating = InvestmentRating.sell;
      else rating = avoidLine ? InvestmentRating.sell : currentRatingContext;

      const scoreMatch =
        line.match(/score[:\s]+([0-9]+)/i) || line.match(/([0-9]+)\s*\/\s*100/);
      const score = scoreMatch
        ? BigInt(Math.min(100, Number.parseInt(scoreMatch[1])))
        : rating === InvestmentRating.buy
          ? 75n
          : rating === InvestmentRating.sell
            ? 25n
            : 55n;

      const priceMatch = line.match(/(?:target|tp|price)[:\s₹$]+([0-9,]+)/i);
      const targetPrice = priceMatch
        ? Number.parseFloat(priceMatch[1].replace(/,/g, ""))
        : 0;

      found.push({ ticker, company, rating, score, targetPrice });
      seen.add(ticker);
    }

    // Also match ticker symbols
    const matches = [...line.matchAll(tickerPattern)];
    for (const match of matches) {
      const ticker = (match[1] || match[2] || match[3] || "").toUpperCase();
      if (!ticker || seen.has(ticker)) continue;

      let rating = InvestmentRating.hold;
      if (/\bbuy\b|\baccumulate\b|\bbullish\b/i.test(line))
        rating = InvestmentRating.buy;
      else if (/\bsell\b|\bavoid\b|\bexit\b|\bbearish\b/i.test(line))
        rating = InvestmentRating.sell;

      const scoreMatch =
        line.match(/score[:\s]+([0-9]+)/i) || line.match(/([0-9]+)\s*\/\s*100/);
      const score = scoreMatch
        ? BigInt(Math.min(100, Number.parseInt(scoreMatch[1])))
        : 60n;

      const priceMatch = line.match(/(?:target|tp|price)[:\s₹$]+([0-9,]+)/i);
      const targetPrice = priceMatch
        ? Number.parseFloat(priceMatch[1].replace(/,/g, ""))
        : 0;

      found.push({
        ticker,
        company: knownCompanies[ticker] || ticker,
        rating,
        score,
        targetPrice,
      });
      seen.add(ticker);
    }
  }

  return found;
}

function parseSignals(lines: string[]) {
  const signals: DailyReportInput["macroSignals"] = [];
  const seen = new Set<string>();

  for (const line of lines) {
    if (line.length < 10) continue;
    const lower = line.toLowerCase();

    let category: MacroCategory | null = null;
    for (const [kw, cat] of Object.entries(SIGNAL_CATEGORIES)) {
      if (lower.includes(kw)) {
        category = cat;
        break;
      }
    }

    if (!category) continue;
    const key = line.substring(0, 40);
    if (seen.has(key)) continue;
    seen.add(key);

    let impact = "Neutral";
    if (/positive|strong|rising|up|bullish|growth|benefit/i.test(line))
      impact = "Positive";
    else if (/negative|weak|falling|down|bearish|risk|decline/i.test(line))
      impact = "Negative";

    signals.push({ category, detail: line.substring(0, 120), impact });
  }

  return signals.slice(0, 10);
}

const SIGNAL_CATEGORIES: Record<string, MacroCategory> = {
  geo: MacroCategory.geo,
  geopolitical: MacroCategory.geo,
  geopolitics: MacroCategory.geo,
  "middle east": MacroCategory.geo,
  war: MacroCategory.geo,
  hormuz: MacroCategory.geo,
  "west asia": MacroCategory.geo,
  domestic: MacroCategory.domestic,
  india: MacroCategory.domestic,
  rbi: MacroCategory.domestic,
  monetary: MacroCategory.domestic,
  policy: MacroCategory.domestic,
  pmi: MacroCategory.domestic,
  credit: MacroCategory.credit,
  yield: MacroCategory.credit,
  bond: MacroCategory.credit,
  liquidity: MacroCategory.credit,
  fpi: MacroCategory.credit,
  cost: MacroCategory.cost,
  inflation: MacroCategory.cost,
  "input cost": MacroCategory.cost,
  commodity: MacroCategory.cost,
  freight: MacroCategory.cost,
  demand: MacroCategory.demand,
  consumption: MacroCategory.demand,
  sales: MacroCategory.demand,
  tech: MacroCategory.tech,
  ai: MacroCategory.tech,
  digital: MacroCategory.tech,
  regulatory: MacroCategory.regulatory,
  regulation: MacroCategory.regulatory,
  sebi: MacroCategory.regulatory,
  compliance: MacroCategory.regulatory,
  excise: MacroCategory.regulatory,
  customs: MacroCategory.regulatory,
};

function parseScenarios(lowerText: string) {
  const baseMatch = lowerText.match(/base[:\s=()]+([0-9]+)%?/);
  const bullMatch = lowerText.match(/bull[:\s=()]+([0-9]+)%?/);
  const bearMatch = lowerText.match(/bear[:\s=()]+([0-9]+)%?/);

  if (baseMatch || bullMatch || bearMatch) {
    const base = baseMatch ? Number.parseInt(baseMatch[1]) : 65;
    const bull = bullMatch ? Number.parseInt(bullMatch[1]) : 20;
    const bear = bearMatch ? Number.parseInt(bearMatch[1]) : 15;
    return { base: BigInt(base), bull: BigInt(bull), bear: BigInt(bear) };
  }

  return { base: 65n, bull: 20n, bear: 15n };
}

function parseKeyDataPoints(lines: string[]) {
  const dataPoints: DailyReportInput["keyDataPoints"] = [];
  const patterns = [
    /crude[:\s$₹]+([0-9.]+)/i,
    /wti[:\s$]+([0-9.]+)/i,
    /brent[:\s$]+([0-9.]+)/i,
    /usd[/\-]inr[:\s]+([0-9.]+)/i,
    /nifty[:\s]+([0-9,]+)/i,
    /sensex[:\s]+([0-9,]+)/i,
    /repo rate[:\s]+([0-9.]+%?)/i,
    /inflation[:\s]+([0-9.]+%?)/i,
    /gdp[:\s]+([0-9.]+%?)/i,
    /auto sales[:\s]+([0-9,]+)/i,
    /pmi[:\s]+([0-9.]+)/i,
    /inr[:\s]+([0-9.]+)/i,
    /credit growth[:\s]+([0-9.]+%?)/i,
    /fpi[:\s$₹]+([0-9.]+)/i,
  ];
  const labels = [
    "Crude",
    "WTI",
    "Brent",
    "USD/INR",
    "Nifty",
    "Sensex",
    "Repo Rate",
    "Inflation",
    "GDP",
    "Auto Sales",
    "Services PMI",
    "INR",
    "Credit Growth",
    "FPI Outflows",
  ];

  const seen = new Set<string>();
  for (const line of lines) {
    for (let i = 0; i < patterns.length; i++) {
      const match = line.match(patterns[i]);
      if (match && !seen.has(labels[i])) {
        dataPoints.push({ key: labels[i], value: match[1].trim() });
        seen.add(labels[i]);
      }
    }
  }

  return dataPoints.slice(0, 8);
}

function parseThemes(lines: string[]) {
  const themes: DailyReportInput["capThemes"] = [];
  const themeKeywords = [
    "earnings",
    "duration",
    "quality",
    "growth",
    "value",
    "momentum",
    "cyclical",
    "defensive",
  ];

  for (const line of lines) {
    const lower = line.toLowerCase();
    for (const kw of themeKeywords) {
      if (lower.includes(kw) && line.length > 15) {
        const hasPositive = /positive|strong|good|high|buy|overweight/i.test(
          line,
        );
        const hasNegative = /negative|weak|poor|low|sell|underweight/i.test(
          line,
        );
        const ratingVal = hasPositive
          ? Rating.positive
          : hasNegative
            ? Rating.negative
            : Rating.neutral;

        themes.push({
          theme: kw.charAt(0).toUpperCase() + kw.slice(1),
          earningsRating: ratingVal,
          durationRating: Rating.neutral,
          riskRating: hasNegative ? Rating.negative : Rating.neutral,
          allocationRating: ratingVal,
        });
        break;
      }
    }
    if (themes.length >= 5) break;
  }

  return themes;
}
