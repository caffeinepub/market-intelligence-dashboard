import {
  Activity,
  BarChart2,
  Database,
  Loader2,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Classification, InvestmentRating } from "../backend";
import type { DailyReport } from "../backend";
import { backend } from "../backend-client";
import { SectorTile } from "../components/SectorTile";
import { SemiCircleGauge } from "../components/SemiCircleGauge";

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
}) {
  return (
    <div
      className="rounded-xl p-4 flex items-center gap-3"
      style={{ background: "#151D27", border: "1px solid #273241" }}
    >
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ background: `${color}22` }}
      >
        <span style={{ color }}>
          <Icon size={16} />
        </span>
      </div>
      <div>
        <div className="text-lg font-bold font-mono text-[#E7EEF6]">
          {value}
        </div>
        <div className="text-[11px] text-[#7E8A97] uppercase tracking-wide">
          {label}
        </div>
      </div>
    </div>
  );
}

export function Dashboard() {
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 size={24} className="animate-spin text-[#3B82F6]" />
      </div>
    );
  }

  const latest = reports[0] || null;

  if (!latest) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <Database size={32} className="text-[#273241] mb-3" />
        <p className="text-[#9AA6B2] font-medium">No reports yet</p>
        <p className="text-[#7E8A97] text-sm mt-1">
          Go to Daily Entry to submit your first market report.
        </p>
      </div>
    );
  }

  const allSectors = new Set(
    reports.flatMap((r) => r.sectorRatings.map((s) => s.sector)),
  );
  const allStocks = new Set(
    reports.flatMap((r) => r.stockIdeas.map((s) => s.ticker)),
  );

  const scenarios = latest.scenarioProbs;
  const latestSignals = latest.macroSignals.slice(0, 5);
  const latestStocks = latest.stockIdeas.slice(0, 5);

  const ratingColors: Record<InvestmentRating, string> = {
    [InvestmentRating.buy]: "#22C55E",
    [InvestmentRating.hold]: "#F5B942",
    [InvestmentRating.sell]: "#EF4444",
  };

  const categoryColors: Record<string, string> = {
    geo: "#EF4444",
    domestic: "#3B82F6",
    credit: "#F5B942",
    cost: "#F59E0B",
    demand: "#22C55E",
    tech: "#8B5CF6",
    regulatory: "#EC4899",
  };

  return (
    <div className="p-5 space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="Total Reports"
          value={reports.length}
          icon={Database}
          color="#3B82F6"
        />
        <StatCard
          label="Sectors Tracked"
          value={allSectors.size}
          icon={BarChart2}
          color="#22C55E"
        />
        <StatCard
          label="Stocks Tracked"
          value={allStocks.size}
          icon={TrendingUp}
          color="#F5B942"
        />
        <StatCard
          label="Signals Logged"
          value={reports.reduce((s, r) => s + r.macroSignals.length, 0)}
          icon={Activity}
          color="#8B5CF6"
        />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Sector Grid */}
        <div
          className="lg:col-span-2 rounded-xl p-4"
          style={{ background: "#151D27", border: "1px solid #273241" }}
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#9AA6B2]">
              Sector Risk Grid
            </h2>
            <span className="text-[10px] text-[#7E8A97]">Latest Report</span>
          </div>
          {latest.sectorRatings.length === 0 ? (
            <p className="text-[#7E8A97] text-sm">
              No sector data in latest report.
            </p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2">
              {latest.sectorRatings.map((s) => (
                <SectorTile key={s.sector} sector={s} />
              ))}
            </div>
          )}
        </div>

        {/* Scenario Gauges */}
        <div
          className="rounded-xl p-4"
          style={{ background: "#151D27", border: "1px solid #273241" }}
        >
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#9AA6B2] mb-3">
            Scenario Probabilities
          </h2>
          <div className="flex flex-col items-center gap-4 py-2">
            <SemiCircleGauge
              value={Number(scenarios.base)}
              color="#F5B942"
              label="Base"
              size={130}
            />
            <div className="flex gap-6 w-full justify-center">
              <SemiCircleGauge
                value={Number(scenarios.bull)}
                color="#22C55E"
                label="Bull"
                size={90}
              />
              <SemiCircleGauge
                value={Number(scenarios.bear)}
                color="#EF4444"
                label="Bear"
                size={90}
              />
            </div>
          </div>
          {latest.keyDataPoints.length > 0 && (
            <div className="mt-4 pt-3 border-t border-[#273241] space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#7E8A97] mb-2">
                Key Data
              </div>
              {latest.keyDataPoints.map((dp) => (
                <div key={dp.key} className="flex justify-between text-xs">
                  <span className="text-[#7E8A97]">{dp.key}</span>
                  <span className="font-mono text-[#E7EEF6] font-medium">
                    {dp.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Second row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Stock Ideas */}
        <div
          className="lg:col-span-2 rounded-xl p-4"
          style={{ background: "#151D27", border: "1px solid #273241" }}
        >
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#9AA6B2] mb-3">
            Latest Stock Ideas
          </h2>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#273241]">
                {["Ticker", "Company", "Rating", "Score", "Target"].map((h) => (
                  <th
                    key={h}
                    className="text-left pb-2 pr-3 text-[#7E8A97] font-semibold uppercase tracking-wide text-[10px]"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {latestStocks.map((s) => (
                <tr
                  key={s.ticker}
                  className="border-b border-[#1E2630] hover:bg-[#1B2430] transition-colors"
                >
                  <td className="py-2.5 pr-3 font-mono font-bold text-[#E7EEF6]">
                    {s.ticker}
                  </td>
                  <td className="py-2.5 pr-3 text-[#9AA6B2]">{s.company}</td>
                  <td className="py-2.5 pr-3">
                    <span
                      className="font-bold uppercase text-[10px] px-1.5 py-0.5 rounded"
                      style={{
                        color: ratingColors[s.rating],
                        background: `${ratingColors[s.rating]}22`,
                      }}
                    >
                      {s.rating}
                    </span>
                  </td>
                  <td
                    className="py-2.5 pr-3 font-mono"
                    style={{
                      color:
                        Number(s.score) >= 70
                          ? "#22C55E"
                          : Number(s.score) >= 50
                            ? "#F5B942"
                            : "#EF4444",
                    }}
                  >
                    {Number(s.score)}
                  </td>
                  <td className="py-2.5 font-mono text-[#9AA6B2]">
                    {s.targetPrice > 0
                      ? `₹${s.targetPrice.toLocaleString()}`
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Signal Feed */}
        <div
          className="rounded-xl p-4"
          style={{ background: "#151D27", border: "1px solid #273241" }}
        >
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#9AA6B2] mb-3">
            Signal Feed
          </h2>
          <div className="space-y-2.5">
            {latestSignals.map((sig, i) => (
              <div
                key={`${sig.category}-${sig.detail.substring(0, 20)}-${i}`}
                className="flex gap-2"
              >
                <span
                  className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full h-fit flex-shrink-0 mt-0.5"
                  style={{
                    background: `${categoryColors[sig.category] || "#3B82F6"}22`,
                    color: categoryColors[sig.category] || "#3B82F6",
                    border: `1px solid ${categoryColors[sig.category] || "#3B82F6"}44`,
                  }}
                >
                  {sig.category}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-[#9AA6B2] leading-snug line-clamp-2">
                    {sig.detail}
                  </p>
                  <span
                    className="text-[10px]"
                    style={{
                      color:
                        sig.impact === "Positive"
                          ? "#22C55E"
                          : sig.impact === "Negative"
                            ? "#EF4444"
                            : "#9AA6B2",
                    }}
                  >
                    {sig.impact}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
