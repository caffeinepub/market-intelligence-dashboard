import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface MacroSignal {
    impact: string;
    detail: string;
    category: MacroCategory;
}
export interface SectorRating {
    trend: TrendDirection;
    sector: string;
    score: bigint;
    classification: Classification;
}
export interface MacroSignalWithTimestamp {
    impact: string;
    detail: string;
    timestamp: bigint;
    category: MacroCategory;
    reportId: bigint;
}
export interface CapAllocationTheme {
    earningsRating: Rating;
    theme: string;
    riskRating: Rating;
    allocationRating: Rating;
    durationRating: Rating;
}
export interface StockIdea {
    ticker: string;
    targetPrice: number;
    score: bigint;
    company: string;
    rating: InvestmentRating;
}
export interface KeyDataPoint {
    key: string;
    value: string;
}
export interface DailyReport {
    id: bigint;
    rawText: string;
    capThemes: Array<CapAllocationTheme>;
    sectorRatings: Array<SectorRating>;
    scenarioProbs: ScenarioProbabilities;
    timestamp: bigint;
    keyDataPoints: Array<KeyDataPoint>;
    stockIdeas: Array<StockIdea>;
    macroSignals: Array<MacroSignal>;
}
export interface ScenarioProbabilities {
    base: bigint;
    bear: bigint;
    bull: bigint;
}
export interface DailyReportInput {
    rawText: string;
    capThemes: Array<CapAllocationTheme>;
    sectorRatings: Array<SectorRating>;
    scenarioProbs: ScenarioProbabilities;
    keyDataPoints: Array<KeyDataPoint>;
    stockIdeas: Array<StockIdea>;
    macroSignals: Array<MacroSignal>;
}
export enum Classification {
    strong = "strong",
    highRisk = "highRisk",
    moderate = "moderate",
    neutral = "neutral"
}
export enum InvestmentRating {
    buy = "buy",
    hold = "hold",
    sell = "sell"
}
export enum MacroCategory {
    geo = "geo",
    regulatory = "regulatory",
    cost = "cost",
    tech = "tech",
    domestic = "domestic",
    demand = "demand",
    credit = "credit"
}
export enum Rating {
    negative = "negative",
    positive = "positive",
    neutral = "neutral"
}
export enum TrendDirection {
    up = "up",
    down = "down",
    flat = "flat"
}
export interface backendInterface {
    clearAllReports(): Promise<void>;
    deleteReport(id: bigint): Promise<boolean>;
    getAllMacroSignals(): Promise<Array<MacroSignalWithTimestamp>>;
    getAllReports(): Promise<Array<DailyReport>>;
    getAllStockIdeas(): Promise<Array<StockIdea>>;
    getMostRecentReport(): Promise<DailyReport | null>;
    getReportById(id: bigint): Promise<DailyReport | null>;
    getReportsCount(): Promise<bigint>;
    getUniqueSectors(): Promise<Array<string>>;
    submitReport(input: DailyReportInput): Promise<bigint>;
}
