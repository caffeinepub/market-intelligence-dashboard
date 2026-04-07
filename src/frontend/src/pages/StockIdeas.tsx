import { Loader2, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { InvestmentRating } from "../backend";
import type { DailyReport } from "../backend";
import { backend } from "../backend-client";

type AggStock = {
  ticker: string;
  company: string;
  latestRating: InvestmentRating;
  latestScore: number;
  timesMentioned: number;
  avgScore: number;
  scores: number[];
  trend: "up" | "down" | "flat";
};

export function StockIdeas() {
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const all = await backend.getAllReports();
        setReports(all);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 size={24} className="animate-spin text-[#3B82F6]" />
      </div>
    );
  if (reports.length === 0)
    return (
      <div className="flex items-center justify-center h-64 text-[#9AA6B2]">
        No reports yet.
      </div>
    );

  const chronological = [...reports].reverse();
  const stockMap: Record<string, AggStock> = {};

  for (const report of chronological) {
    for (const s of report.stockIdeas) {
      if (!stockMap[s.ticker]) {
        stockMap[s.ticker] = {
          ticker: s.ticker,
          company: s.company,
          latestRating: s.rating,
          latestScore: Number(s.score),
          timesMentioned: 0,
          avgScore: 0,
          scores: [],
          trend: "flat",
        };
      }
      const agg = stockMap[s.ticker];
      agg.timesMentioned++;
      agg.scores.push(Number(s.score));
      agg.latestRating = s.rating;
      agg.latestScore = Number(s.score);
    }
  }

  for (const agg of Object.values(stockMap)) {
    agg.avgScore = Math.round(
      agg.scores.reduce((s, n) => s + n, 0) / agg.scores.length,
    );
    if (agg.scores.length >= 2) {
      const first = agg.scores[0];
      const last = agg.scores[agg.scores.length - 1];
      if (last > first + 5) agg.trend = "up";
      else if (last < first - 5) agg.trend = "down";
    }
  }

  const stocks = Object.values(stockMap).sort(
    (a, b) => b.timesMentioned - a.timesMentioned,
  );

  const ratingColors: Record<InvestmentRating, string> = {
    [InvestmentRating.buy]: "#22C55E",
    [InvestmentRating.hold]: "#F5B942",
    [InvestmentRating.sell]: "#EF4444",
  };

  return (
    <div className="p-5">
      <div
        className="rounded-xl p-4"
        style={{ background: "#151D27", border: "1px solid #273241" }}
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#9AA6B2]">
            Stock Ideas Tracker
          </h2>
          <span className="text-xs text-[#7E8A97]">
            {stocks.length} unique stocks
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#273241]">
                {[
                  "Ticker",
                  "Company",
                  "Latest Rating",
                  "Latest Score",
                  "Mentions",
                  "Avg Score",
                  "Trend",
                  "Score History",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left pb-2 pr-4 text-[#7E8A97] font-semibold uppercase tracking-wide text-[10px] whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stocks.map((s) => (
                <tr
                  key={s.ticker}
                  className="border-b border-[#1E2630] hover:bg-[#1B2430] transition-colors"
                >
                  <td className="py-3 pr-4 font-mono font-bold text-[#E7EEF6]">
                    {s.ticker}
                  </td>
                  <td className="py-3 pr-4 text-[#9AA6B2] max-w-[140px] truncate">
                    {s.company}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className="font-bold uppercase text-[10px] px-1.5 py-0.5 rounded"
                      style={{
                        color: ratingColors[s.latestRating],
                        background: `${ratingColors[s.latestRating]}22`,
                      }}
                    >
                      {s.latestRating}
                    </span>
                  </td>
                  <td
                    className="py-3 pr-4 font-mono"
                    style={{
                      color:
                        s.latestScore >= 70
                          ? "#22C55E"
                          : s.latestScore >= 50
                            ? "#F5B942"
                            : "#EF4444",
                    }}
                  >
                    {s.latestScore}
                  </td>
                  <td className="py-3 pr-4 font-mono text-[#9AA6B2]">
                    {s.timesMentioned}
                  </td>
                  <td className="py-3 pr-4 font-mono text-[#E7EEF6]">
                    {s.avgScore}
                  </td>
                  <td className="py-3 pr-4">
                    {s.trend === "up" ? (
                      <span className="flex items-center gap-1 text-[#22C55E]">
                        <TrendingUp size={12} />
                        Up
                      </span>
                    ) : s.trend === "down" ? (
                      <span className="flex items-center gap-1 text-[#EF4444]">
                        <TrendingDown size={12} />
                        Down
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[#9CA3AF]">
                        <Minus size={12} />
                        Flat
                      </span>
                    )}
                  </td>
                  <td className="py-3">
                    <div className="flex items-end gap-0.5 h-5">
                      {s.scores.map((sc, i) => (
                        <div
                          key={`score-${s.ticker}-${i}`}
                          className="w-2 rounded-sm"
                          style={{
                            height: `${Math.max(4, sc / 5)}px`,
                            background:
                              sc >= 70
                                ? "#22C55E"
                                : sc >= 50
                                  ? "#F5B942"
                                  : "#EF4444",
                          }}
                        />
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
