import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { MacroCategory } from "../backend";
import type { MacroSignalWithTimestamp } from "../backend";
import { backend } from "../backend-client";

const ALL_CATEGORIES = ["all", ...Object.values(MacroCategory)] as const;
type FilterCat = (typeof ALL_CATEGORIES)[number];

const categoryColors: Record<string, string> = {
  geo: "#EF4444",
  domestic: "#3B82F6",
  credit: "#F5B942",
  cost: "#F59E0B",
  demand: "#22C55E",
  tech: "#8B5CF6",
  regulatory: "#EC4899",
};

function formatTs(ts: bigint) {
  return new Date(Number(ts) / 1_000_000).toLocaleString("en-IN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function SignalFeed() {
  const [signals, setSignals] = useState<MacroSignalWithTimestamp[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterCat>("all");

  useEffect(() => {
    (async () => {
      try {
        const all = await backend.getAllMacroSignals();
        setSignals(all);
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

  const filtered =
    filter === "all" ? signals : signals.filter((s) => s.category === filter);

  return (
    <div className="p-5">
      <div
        className="rounded-xl p-4"
        style={{ background: "#151D27", border: "1px solid #273241" }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#9AA6B2]">
            Macro Signal Feed
          </h2>
          <span className="text-xs text-[#7E8A97]">
            {filtered.length} signals
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full transition-all"
              style={{
                background:
                  filter === cat
                    ? cat === "all"
                      ? "#3B82F6"
                      : categoryColors[cat] || "#3B82F6"
                    : "#1E2630",
                color:
                  filter === cat
                    ? "#fff"
                    : cat === "all"
                      ? "#9AA6B2"
                      : categoryColors[cat] || "#9AA6B2",
                border: `1px solid ${filter === cat ? (cat === "all" ? "#3B82F6" : categoryColors[cat] || "#3B82F6") : "#273241"}`,
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="text-[#7E8A97] text-sm">No signals found.</p>
        ) : (
          <div className="space-y-2">
            {filtered.map((sig, i) => (
              <div
                key={`${sig.category}-${sig.reportId}-${i}`}
                className="flex gap-3 p-3 rounded-lg hover:bg-[#1B2430] transition-colors"
                style={{ border: "1px solid #1E2630" }}
              >
                <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                  <span
                    className="text-[9px] font-bold uppercase px-2 py-1 rounded-full"
                    style={{
                      background: `${categoryColors[sig.category] || "#3B82F6"}22`,
                      color: categoryColors[sig.category] || "#3B82F6",
                      border: `1px solid ${categoryColors[sig.category] || "#3B82F6"}44`,
                    }}
                  >
                    {sig.category}
                  </span>
                  <span className="text-[10px] text-[#4A5568] font-mono whitespace-nowrap">
                    {formatTs(sig.timestamp)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[#E7EEF6] leading-snug">
                    {sig.detail}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className="text-[10px] font-semibold"
                      style={{
                        color:
                          sig.impact === "Positive"
                            ? "#22C55E"
                            : sig.impact === "Negative"
                              ? "#EF4444"
                              : "#9CA3AF",
                      }}
                    >
                      &#x25CF; {sig.impact}
                    </span>
                    <span className="text-[10px] text-[#4A5568]">
                      Report #{String(sig.reportId)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
