import { Loader2, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Classification, TrendDirection } from "../backend";
import type { DailyReport, SectorRating } from "../backend";
import { backend } from "../backend-client";
import { SectorTile } from "../components/SectorTile";

type SectorStats = {
  sector: string;
  strong: number;
  moderate: number;
  highRisk: number;
  neutral: number;
  total: number;
  consistencyScore: number;
  trend: "improving" | "deteriorating" | "stable";
  latestRating: SectorRating | null;
};

export function SectorView() {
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
        No reports yet. Add your first report in Daily Entry.
      </div>
    );

  const latest = reports[0];

  // Compute sector stats across all reports
  const statsMap: Record<string, SectorStats> = {};

  // Process in chronological order (oldest first) for trend detection
  const chronological = [...reports].reverse();

  for (const report of chronological) {
    for (const sr of report.sectorRatings) {
      if (!statsMap[sr.sector]) {
        statsMap[sr.sector] = {
          sector: sr.sector,
          strong: 0,
          moderate: 0,
          highRisk: 0,
          neutral: 0,
          total: 0,
          consistencyScore: 0,
          trend: "stable",
          latestRating: null,
        };
      }
      const s = statsMap[sr.sector];
      s.total++;
      if (sr.classification === Classification.strong) s.strong++;
      else if (sr.classification === Classification.moderate) s.moderate++;
      else if (sr.classification === Classification.highRisk) s.highRisk++;
      else s.neutral++;
      s.latestRating = sr;
    }
  }

  // Compute consistency score and trend
  for (const s of Object.values(statsMap)) {
    s.consistencyScore =
      s.total > 0 ? Math.round((s.strong / s.total) * 100) : 0;

    // Trend: compare score in first half vs second half of appearances
    const appearances = chronological.flatMap((r) =>
      r.sectorRatings.filter((sr) => sr.sector === s.sector),
    );
    if (appearances.length >= 2) {
      const mid = Math.ceil(appearances.length / 2);
      const firstHalfAvg =
        appearances.slice(0, mid).reduce((sum, a) => sum + Number(a.score), 0) /
        mid;
      const secondHalfAvg =
        appearances.slice(mid).reduce((sum, a) => sum + Number(a.score), 0) /
        (appearances.length - mid);
      if (secondHalfAvg > firstHalfAvg + 5) s.trend = "improving";
      else if (secondHalfAvg < firstHalfAvg - 5) s.trend = "deteriorating";
    }
  }

  const statsArr = Object.values(statsMap).sort(
    (a, b) => b.consistencyScore - a.consistencyScore,
  );

  const classColors: Record<Classification, string> = {
    [Classification.strong]: "#22C55E",
    [Classification.moderate]: "#F5B942",
    [Classification.highRisk]: "#EF4444",
    [Classification.neutral]: "#9CA3AF",
  };

  return (
    <div className="p-5 space-y-5">
      {/* Latest report sector grid */}
      <div
        className="rounded-xl p-4"
        style={{ background: "#151D27", border: "1px solid #273241" }}
      >
        <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#9AA6B2] mb-3">
          Current Sector Status (Latest Report)
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {latest.sectorRatings.map((s) => (
            <SectorTile key={s.sector} sector={s} />
          ))}
        </div>
      </div>

      {/* Consistency table */}
      <div
        className="rounded-xl p-4"
        style={{ background: "#151D27", border: "1px solid #273241" }}
      >
        <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#9AA6B2] mb-3">
          Sector Consistency Across All Reports
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#273241]">
                {[
                  "Sector",
                  "Strong",
                  "Moderate",
                  "High Risk",
                  "Neutral",
                  "Total",
                  "Consistency %",
                  "Trend",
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
              {statsArr.map((s) => (
                <tr
                  key={s.sector}
                  className="border-b border-[#1E2630] hover:bg-[#1B2430] transition-colors"
                >
                  <td className="py-2.5 pr-4 font-semibold text-[#E7EEF6]">
                    {s.sector}
                  </td>
                  <td
                    className="py-2.5 pr-4 font-mono"
                    style={{ color: classColors[Classification.strong] }}
                  >
                    {s.strong}
                  </td>
                  <td
                    className="py-2.5 pr-4 font-mono"
                    style={{ color: classColors[Classification.moderate] }}
                  >
                    {s.moderate}
                  </td>
                  <td
                    className="py-2.5 pr-4 font-mono"
                    style={{ color: classColors[Classification.highRisk] }}
                  >
                    {s.highRisk}
                  </td>
                  <td
                    className="py-2.5 pr-4 font-mono"
                    style={{ color: classColors[Classification.neutral] }}
                  >
                    {s.neutral}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-[#9AA6B2]">
                    {s.total}
                  </td>
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-[#273241] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${s.consistencyScore}%`,
                            background:
                              s.consistencyScore >= 60
                                ? "#22C55E"
                                : s.consistencyScore >= 40
                                  ? "#F5B942"
                                  : "#EF4444",
                          }}
                        />
                      </div>
                      <span className="font-mono text-[#E7EEF6]">
                        {s.consistencyScore}%
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5">
                    {s.trend === "improving" ? (
                      <span className="flex items-center gap-1 text-[#22C55E]">
                        <TrendingUp size={12} />
                        Improving
                      </span>
                    ) : s.trend === "deteriorating" ? (
                      <span className="flex items-center gap-1 text-[#EF4444]">
                        <TrendingDown size={12} />
                        Declining
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[#9CA3AF]">
                        <Minus size={12} />
                        Stable
                      </span>
                    )}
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
