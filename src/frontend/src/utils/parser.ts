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
      /^#{1,4}\s*[\u{1F300}-\u{1FFFF}\u{2600}-\u{27BF}]?\s*(strong|winner|winners|overweight|bullish|top pick|outperform|beneficiar)/iu,
      /^\*{0,2}(strong|winner|winners|overweight|bullish|outperform)\*{0,2}\s*[:\-]?$/i,
      /strong\s*[:\-]/i,
      /^winners?\s*[:\-]/i,
    ],
    cls: Classification.strong,
  },
  {
    patterns: [
      /^#{1,4}\s*[\u{1F300}-\u{1FFFF}\u{2600}-\u{27BF}]?\s*(moderate|selective|mixed|cautious)/iu,
      /^\*{0,2}(moderate|selective|mixed|cautious)\*{0,2}\s*[:\-]?$/i,
      /moderate\s*[:\-]/i,
    ],
    cls: Classification.moderate,
  },
  {
    patterns: [
      /^#{1,4}\s*[\u{1F300}-\u{1FFFF}\u{2600}-\u{27BF}]?\s*(neutral|large banks|stable)/iu,
      /^\*{0,2}neutral\*{0,2}\s*[:\-]?$/i,
      /^neutral\s*[:\-]/i,
    ],
    cls: Classification.neutral,
  },
  {
    patterns: [
      /^#{1,4}\s*[\u{1F300}-\u{1FFFF}\u{2600}-\u{27BF}]?\s*(high risk|highrisk|avoid|loser|losers|underweight|bearish|underperform|weak|structural weak|structural loser)/iu,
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

// ---------------------------------------------------------------------------
// Comprehensive blacklist — terms that look like tickers but are NOT stocks
// ---------------------------------------------------------------------------
const TICKER_BLACKLIST = new Set([
  "EV",
  "CAGR",
  "QTS",
  "ATF",
  "YOY",
  "MT",
  "ML",
  "MSME",
  "FPI",
  "GDP",
  "IPO",
  "ICE",
  "PV",
  "ARPU",
  "MNC",
  "AGR",
  "SEBI",
  "DGCA",
  "DOT",
  "REIT",
  "2W",
  "4G",
  "2G",
  "AC",
  "AI",
  "EPS",
  "PE",
  "ROE",
  "ROI",
  "EBITDA",
  "PAT",
  "NIM",
  "NPA",
  "AUM",
  "NAV",
  "WTI",
  "LNG",
  "LPG",
  "CPI",
  "IIP",
  "PMI",
  "RBI",
  "FII",
  "DII",
  "PEG",
  "OPM",
  "NPM",
  "IRR",
  "NPV",
  "WACC",
  "FCFF",
  "ITR",
  "GST",
  "PAN",
  "KYC",
  "EMI",
  "SIP",
  "MF",
  "ETF",
  "NFO",
  "HNI",
  "SME",
  "NBFC",
  "HFC",
  "IFC",
  "MFI",
  "PLI",
  "PTC",
  "OTC",
  "SOP",
  "MOU",
  "JV",
  "SPV",
  "IPP",
  "PPA",
  "SLA",
  "KPI",
  "OEM",
  "B2B",
  "B2C",
  "D2C",
  "SaaS",
  "EPC",
  "BOT",
  "HAM",
  "O&M",
  "USD",
  "INR",
  "EUR",
  "GBP",
  "JPY",
  "API",
  "CTO",
  "CEO",
  "CFO",
  "COO",
  "CMD",
  "MD",
  "ED",
  "VP",
  "GM",
  "YTD",
  "QoQ",
  "MoM",
  "TTM",
  "LTM",
  "FY",
  "H1",
  "H2",
  "Q1",
  "Q2",
  "Q3",
  "Q4",
  "ICU",
  "FDA",
  "WHO",
  "WEF",
  "IMF",
  "WB",
  "ADB",
  "IDA",
  "BIS",
  "PSU",
  "ONGC",
  "NTPC",
  "BHEL",
  "SAIL",
  "RINL",
  "NALCO",
  "NMDC",
]);

// ---------------------------------------------------------------------------
// Heading detector — returns true when a line marks a STOCK IDEAS section
// ---------------------------------------------------------------------------
function isStockIdeasHeading(line: string): boolean {
  // Primary check: line contains "STOCK IDEAS" anywhere (case-insensitive).
  // This handles BOTH "STEP 6 — STOCK IDEAS" AND "STEP 15 — STOCK IDEAS" and any
  // future step number, without relying on a specific step range.
  // Also matches "STRONG THEMES", "## CONVICTION IDEAS", "# STOCK PICKS", etc.
  return /stock\s+ideas?|strong\s+themes?|conviction\s+(ideas?|picks?|stocks?)|stock\s+picks?/i.test(
    line,
  );
}

// ---------------------------------------------------------------------------
// Determines whether a heading line should STOP the stock section extraction.
//
// Stop rules (a heading stops the section only if ALL apply):
//   1. The line starts with one or more # characters.
//   2. The stripped content does NOT start with a digit (not a numbered entry
//      like "## 1. Company Name" or "## 2. **Company**").
//   3. The stripped content does NOT match known sub-section headings that live
//      INSIDE the stock block (STRONG THEMES, MODERATE, CONVICTION, etc.).
//   4. The stripped content does NOT start with an emoji (e.g. "## 🔥 STRONG").
//
// Examples that must NOT stop the section:
//   "## 1. **Syngene International**"  → starts with digit → keep going
//   "## 🔥 STRONG THEMES"              → starts with emoji → keep going
//   "## STRONG THEMES"                 → sub-section keyword → keep going
//
// Examples that MUST stop the section:
//   "# STEP 16 — FINAL SIGNAL"         → new top-level step → stop
//   "## STEP 7 — FINAL DECISION"       → new major section → stop
//   "# FINAL VERDICT"                  → new major section → stop
// ---------------------------------------------------------------------------
function shouldStopStockSection(line: string): boolean {
  if (!line.startsWith("#")) return false;

  // Strip leading # characters and whitespace to get the heading content
  const stripped = line.replace(/^#+\s*/, "");

  // Never stop on numbered entries: "1. Company" or "1. **Company**"
  if (/^\d+\./.test(stripped)) return false;

  // Never stop on known sub-section headings inside the stock block
  if (/strong\s+themes?|moderate|conviction|picks?|weak|avoid/i.test(stripped))
    return false;

  // Never stop on emoji-prefixed sub-headings (e.g. "🔥 STRONG THEMES")
  // Unicode emoji range check using a broad emoji-like character class
  if (/^[\u{1F300}-\u{1FFFF}\u{2600}-\u{27BF}]/u.test(stripped)) return false;

  // Anything else that begins with # is a new top-level section — stop
  return true;
}

// ---------------------------------------------------------------------------
// Extract only the lines that belong to STOCK IDEAS sections
// ---------------------------------------------------------------------------
function extractStockSectionLines(lines: string[]): string[] {
  const result: string[] = [];
  let inStockSection = false;

  for (const line of lines) {
    if (isStockIdeasHeading(line)) {
      inStockSection = true;
      result.push(line);
      continue;
    }
    // Stop when we hit a new major section heading (not a numbered entry or sub-heading)
    if (inStockSection && shouldStopStockSection(line)) {
      inStockSection = false;
      continue;
    }
    if (inStockSection) {
      result.push(line);
    }
  }

  return result;
}

function parseStocks(lines: string[]) {
  const found: DailyReportInput["stockIdeas"] = [];
  const seen = new Set<string>();

  // Scope parsing strictly to STOCK IDEAS sections
  const stockLines = extractStockSectionLines(lines);

  // If no stock section was found, return empty — do NOT fall back to full text
  if (stockLines.length === 0) return found;

  // Named company registry: [matchPattern, ticker, displayName]
  const namedCompanyPatterns: Array<[RegExp, string, string]> = [
    // Small/mid-cap focus from user's framework
    [/\bSyngene International\b/i, "SYNGENE", "Syngene International"],
    [/\bJBM Auto\b/i, "JBMAUTO", "JBM Auto"],
    [/\bKalyan Jewellers?\b/i, "KALYANKJIL", "Kalyan Jewellers"],
    [/\bApar Industries\b/i, "APARINDS", "Apar Industries"],
    [/\bAmber Enterprises\b/i, "AMBER", "Amber Enterprises"],
    [/\bChambal Fertilisers?\b/i, "CHAMBLFERT", "Chambal Fertilisers"],
    [/\bParadeep Phosphates?\b/i, "PARADEEP", "Paradeep Phosphates"],
    [/\bGujarat State Petronet\b/i, "GSPL", "Gujarat State Petronet"],
    [/\bAegis Logistics\b/i, "AEGISLOG", "Aegis Logistics"],
    [/\bDeepa[kx] Fertilisers?\b/i, "DEEPAKFERT", "Deepak Fertilisers"],
    [/\bICICI Securities\b/i, "ISEC", "ICICI Securities"],
    [/\bCera Sanitaryware\b/i, "CERA", "Cera Sanitaryware"],
    [/\bKajaria Ceramics\b/i, "KAJARIACE", "Kajaria Ceramics"],
    [/\bBiocon\b/i, "BIOCON", "Biocon"],
    [/\bCoforge\b/i, "COFORGE", "Coforge"],
    [/\bNexus Select\b/i, "NEXUSMALLS", "Nexus Select Trust"],
    [/\bIHH Healthcare\b/i, "IHH", "IHH Healthcare"],
    // Unicorn / startup framework stocks
    [/\bRoute Mobile\b/i, "ROUTEMOBILE", "Route Mobile"],
    [/\bZaggle Prepaid\b/i, "ZAGGLE", "Zaggle Prepaid"],
    [/\bKFin Tech(?:nologies)?\b/i, "KFINTECH", "KFin Technologies"],
    [/\bCAMS\b|\bComputer Age Management\b/i, "CAMS", "CAMS"],
    [/\bNazara Tech(?:nologies)?\b/i, "NAZARA", "Nazara Technologies"],
    [
      /\bBlackBuck\b|\bZinka Logistics\b/i,
      "ZINKA",
      "BlackBuck (Zinka Logistics)",
    ],
    [/\bOYO\b|\bOravel\b/i, "OYO", "OYO"],
    [/\bPhonePe\b/i, "PHONEPE", "PhonePe"],
    [/\bZepto\b/i, "ZEPTO", "Zepto"],
    [/\bRapido\b/i, "RAPIDO", "Rapido"],
    [/\bFractal Analytics\b/i, "FRACTAL", "Fractal Analytics"],
    // Large caps (only in explicit stock ideas sections)
    [/\bReliance Industries\b/i, "RELIANCE", "Reliance Industries"],
    [/\bInfosys\b/i, "INFY", "Infosys"],
    [/\bHDFC Bank\b/i, "HDFCBANK", "HDFC Bank"],
    [/\bICICI Bank\b/i, "ICICIBANK", "ICICI Bank"],
    [/\bTata Steel\b/i, "TATASTEEL", "Tata Steel"],
    [/\bWipro\b/i, "WIPRO", "Wipro"],
    [/\bSun Pharma\b/i, "SUNPHARMA", "Sun Pharma"],
    [/\bBajaj Finance\b/i, "BAJFINANCE", "Bajaj Finance"],
    [/\bSBI\b|\bState Bank of India\b/i, "SBIN", "State Bank of India"],
    [/\bMaruti Suzuki\b/i, "MARUTI", "Maruti Suzuki"],
    [/\bHindalco\b/i, "HINDALCO", "Hindalco"],
    [/\bTitan Company\b|\bTitan\b/i, "TITAN", "Titan Company"],
    [/\bHCL Tech(?:nologies)?\b/i, "HCLTECH", "HCL Technologies"],
    [/\bKotak (?:Mahindra )?Bank\b/i, "KOTAKBANK", "Kotak Bank"],
    [/\bNestle India\b/i, "NESTLEIND", "Nestle India"],
    [/\bTCS\b|\bTata Consultancy\b/i, "TCS", "Tata Consultancy"],
  ];

  // Only match explicit $TICKER or TICKER.NS formats (NOT bare uppercase words)
  const strictTickerPattern = /\$([A-Z]{2,10})|\b([A-Z]{2,10})\.NS\b/g;

  // Rating context updated by sub-headings within the stock section
  let currentRatingContext: InvestmentRating = InvestmentRating.buy;
  const STRONG_SECTION =
    /^#{1,4}\s*(strong|buy|conviction|top pick|overweight)/i;
  const MODERATE_SECTION = /^#{1,4}\s*(moderate|hold|neutral)/i;
  const AVOID_SECTION = /^#{1,4}\s*(avoid|sell|high risk|weak)/i;

  // Multi-line block parsing: accumulate lines belonging to a numbered entry
  // e.g. "1. Syngene International" starts a block; next numbered entry ends it
  interface StockBlock {
    name: string;
    ticker: string;
    lines: string[];
  }

  const blocks: StockBlock[] = [];
  let currentBlock: StockBlock | null = null;

  for (const line of stockLines) {
    // Update rating context from sub-section headings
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

    // Detect numbered entry in EITHER of these formats:
    //   Type 1 — "## 1. **Syngene International**"  (bold wraps the name only)
    //   Type 2 — "## **1. Route Mobile**"            (bold wraps number + name)
    //   Plain  — "1. Kalyan Jewellers"
    //
    // Regex breakdown:
    //   ^(?:#{1,4}\s*)?           — optional leading ## markers
    //   \*{0,2}                   — optional ** before the digit (Type 2)
    //   (\d+)\.\s+                — "1. " numbering (captured but not used)
    //   \*{0,2}                   — optional ** after digit (closes Type 2 OR opens Type 1)
    //   (?:[\u{1F300}-\u{1FFFF}\u{2600}-\u{27BF}]\s*)?  — optional leading emoji
    //   \*{0,2}(.+?)\*{0,2}\s*$  — name, optionally wrapped in **bold**
    const numberedEntry = line.match(
      /^(?:#{1,4}\s*)?\*{0,2}(\d+)\.\s+\*{0,2}(?:[\u{1F300}-\u{1FFFF}\u{2600}-\u{27BF}]\s*)?\*{0,2}(.+?)\*{0,2}\s*$/u,
    );
    if (numberedEntry) {
      if (currentBlock) blocks.push(currentBlock);
      currentBlock = {
        name: numberedEntry[2].trim(),
        ticker: "",
        lines: [line],
      };
      continue;
    }

    if (currentBlock) {
      currentBlock.lines.push(line);
    }
  }
  if (currentBlock) blocks.push(currentBlock);

  // Process each named block
  for (const block of blocks) {
    const blockText = block.lines.join(" ");
    const nameToMatch = block.name;

    // Try to identify the company by matching against the named patterns
    let matched = false;
    for (const [pattern, ticker, company] of namedCompanyPatterns) {
      if (!pattern.test(nameToMatch) && !pattern.test(blockText)) continue;
      if (seen.has(ticker)) continue;

      const scoreMatch =
        blockText.match(/\*{0,2}score[:\s]+([0-9]+)/i) ||
        blockText.match(/([0-9]+)\s*\/\s*100/);
      const score = scoreMatch
        ? BigInt(Math.min(100, Number.parseInt(scoreMatch[1])))
        : currentRatingContext === InvestmentRating.buy
          ? 75n
          : currentRatingContext === InvestmentRating.sell
            ? 25n
            : 55n;

      let rating = currentRatingContext;
      if (/\bbuy\b|\baccumulate\b|\bbullish\b/i.test(blockText))
        rating = InvestmentRating.buy;
      else if (/\bsell\b|\bavoid\b|\bexit\b|\bbearish\b/i.test(blockText))
        rating = InvestmentRating.sell;

      const priceMatch = blockText.match(
        /(?:target|tp|price)[:\s₹$]+([0-9,]+)/i,
      );
      const targetPrice = priceMatch
        ? Number.parseFloat(priceMatch[1].replace(/,/g, ""))
        : 0;

      found.push({ ticker, company, rating, score, targetPrice });
      seen.add(ticker);
      matched = true;
      break;
    }

    // If no named pattern matched, use the raw name as-is (for user-defined stocks)
    if (!matched) {
      const rawName = nameToMatch.replace(/[*_`]/g, "").trim();
      // Derive a ticker from the name (first word, uppercase, max 10 chars)
      const derivedTicker = rawName
        .split(/\s+/)[0]
        .toUpperCase()
        .substring(0, 10);
      if (
        rawName.length > 2 &&
        !TICKER_BLACKLIST.has(derivedTicker) &&
        !seen.has(derivedTicker)
      ) {
        const scoreMatch =
          block.lines.join(" ").match(/\*{0,2}score[:\s]+([0-9]+)/i) ||
          block.lines.join(" ").match(/([0-9]+)\s*\/\s*100/);
        const score = scoreMatch
          ? BigInt(Math.min(100, Number.parseInt(scoreMatch[1])))
          : 70n;

        let rating = currentRatingContext;
        const bt = block.lines.join(" ");
        if (/\bbuy\b|\baccumulate\b|\bbullish\b/i.test(bt))
          rating = InvestmentRating.buy;
        else if (/\bsell\b|\bavoid\b|\bexit\b/i.test(bt))
          rating = InvestmentRating.sell;

        found.push({
          ticker: derivedTicker,
          company: rawName,
          rating,
          score,
          targetPrice: 0,
        });
        seen.add(derivedTicker);
      }
    }
  }

  // Also scan stock section lines for explicit $TICKER or TICKER.NS formats
  for (const line of stockLines) {
    const matches = [...line.matchAll(strictTickerPattern)];
    for (const match of matches) {
      const ticker = (match[1] || match[2] || "").toUpperCase();
      if (!ticker || seen.has(ticker)) continue;
      if (TICKER_BLACKLIST.has(ticker)) continue;

      const scoreMatch =
        line.match(/score[:\s]+([0-9]+)/i) || line.match(/([0-9]+)\s*\/\s*100/);
      const score = scoreMatch
        ? BigInt(Math.min(100, Number.parseInt(scoreMatch[1])))
        : 60n;

      let rating = InvestmentRating.hold;
      if (/\bbuy\b|\baccumulate\b|\bbullish\b/i.test(line))
        rating = InvestmentRating.buy;
      else if (/\bsell\b|\bavoid\b|\bexit\b/i.test(line))
        rating = InvestmentRating.sell;

      const priceMatch = line.match(/(?:target|tp|price)[:\s₹$]+([0-9,]+)/i);
      const targetPrice = priceMatch
        ? Number.parseFloat(priceMatch[1].replace(/,/g, ""))
        : 0;

      found.push({ ticker, company: ticker, rating, score, targetPrice });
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
  // Matches formats:
  //   "Base (65%)"           → base[:\s=()]+digits
  //   "Base Case (65%)"      → base\b.*?\(digits
  //   "### **Base Case (65%)**" → same after stripping
  //   "base: 65%"            → base[:\s=()]+digits
  const baseMatch =
    lowerText.match(/base[:\s=()]+([0-9]+)%?/) ||
    lowerText.match(/\bbase\b[^(]*\(([0-9]+)%?\)/);
  const bullMatch =
    lowerText.match(/bull[:\s=()]+([0-9]+)%?/) ||
    lowerText.match(/\bbull\b[^(]*\(([0-9]+)%?\)/);
  const bearMatch =
    lowerText.match(/bear[:\s=()]+([0-9]+)%?/) ||
    lowerText.match(/\bbear\b[^(]*\(([0-9]+)%?\)/);

  if (baseMatch || bullMatch || bearMatch) {
    const base = baseMatch ? Number.parseInt(baseMatch[1]) : 65;
    const bull = bullMatch ? Number.parseInt(bullMatch[1]) : 20;
    const bear = bearMatch ? Number.parseInt(bearMatch[1]) : 15;
    // Clamp to valid Nat range and ensure all three sum to a reasonable total
    return {
      base: BigInt(Math.max(0, Math.min(100, base))),
      bull: BigInt(Math.max(0, Math.min(100, bull))),
      bear: BigInt(Math.max(0, Math.min(100, bear))),
    };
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
