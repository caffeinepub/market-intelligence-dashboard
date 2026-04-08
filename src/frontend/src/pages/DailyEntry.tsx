import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { DailyReportInput } from "../backend";
import { backend } from "../backend-client";
import { parseMarketText } from "../utils/parser";

const PLACEHOLDER = `Paste your daily market analysis here...

Example format:
- Technology: STRONG - AI momentum strong, bullish
- Financials: MODERATE - Credit growth stable
- RELIANCE: BUY, Score: 82, Target: 3200
- GEO: Middle East tensions elevated
- Base: 65%, Bull: 20%, Bear: 15%
- Crude: $83, Nifty: 24800`;

function CollapsibleSection({
  title,
  count,
  children,
}: { title: string; count: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div
      className="rounded-lg overflow-hidden"
      style={{ border: "1px solid #273241" }}
    >
      <button
        type="button"
        className="w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-[#1B2430] transition-colors"
        style={{ background: "#1A2431" }}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="text-xs font-bold uppercase tracking-wider text-[#9AA6B2]">
          {title}
        </span>
        <div className="flex items-center gap-2">
          <span
            className="text-xs font-mono px-1.5 py-0.5 rounded"
            style={{ background: "#273241", color: "#E7EEF6" }}
          >
            {count}
          </span>
          {open ? (
            <ChevronUp size={14} className="text-[#7E8A97]" />
          ) : (
            <ChevronDown size={14} className="text-[#7E8A97]" />
          )}
        </div>
      </button>
      {open && <div className="p-3">{children}</div>}
    </div>
  );
}

export function DailyEntry() {
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState<DailyReportInput | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleParse = () => {
    if (!text.trim()) {
      toast.error("Please paste some market analysis text first.");
      return;
    }
    try {
      const result = parseMarketText(text);
      setParsed(result);
    } catch (e) {
      console.error("[parseMarketText] error:", e);
      const message =
        e instanceof Error
          ? e.message
          : typeof e === "string"
            ? e
            : "Parse error — check console.";
      toast.error(`Parse failed: ${message}`, { duration: 8000 });
    }
  };

  const handleSubmit = async () => {
    if (!parsed) {
      toast.error("Please parse the text first.");
      return;
    }
    setSubmitting(true);
    try {
      await backend.submitReport(parsed);
      setSuccess(true);
      toast.success("Report submitted successfully!");
      setTimeout(() => {
        setText("");
        setParsed(null);
        setSuccess(false);
      }, 1500);
    } catch (e) {
      console.error("[submitReport] error:", e);
      const message =
        e instanceof Error
          ? e.message
          : typeof e === "string"
            ? e
            : "Unknown error — check the browser console for details.";
      toast.error(`Submit failed: ${message}`, { duration: 8000 });
    } finally {
      setSubmitting(false);
    }
  };

  const classColors: Record<string, string> = {
    strong: "#22C55E",
    moderate: "#F5B942",
    highRisk: "#EF4444",
    neutral: "#9CA3AF",
  };
  const ratingColors: Record<string, string> = {
    buy: "#22C55E",
    hold: "#F5B942",
    sell: "#EF4444",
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
    <div className="p-5 max-w-4xl space-y-4">
      <div
        className="rounded-xl p-4"
        style={{ background: "#151D27", border: "1px solid #273241" }}
      >
        <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#9AA6B2] mb-3">
          Paste Market Analysis
        </h2>
        <Textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setParsed(null);
            setSuccess(false);
          }}
          placeholder={PLACEHOLDER}
          className="min-h-[240px] font-mono text-xs resize-y"
          data-ocid="market-text-input"
          style={{
            background: "#0E1622",
            border: "1px solid #273241",
            color: "#E7EEF6",
            lineHeight: "1.6",
          }}
        />
        <div className="flex gap-3 mt-3">
          <Button
            type="button"
            onClick={handleParse}
            variant="outline"
            className="text-sm"
            data-ocid="parse-btn"
            style={{
              borderColor: "#3B82F6",
              color: "#3B82F6",
              background: "#3B82F611",
            }}
          >
            Parse &amp; Preview
          </Button>
          {parsed && (
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={submitting || success}
              className="text-sm"
              data-ocid="submit-report-btn"
              style={{
                background: success ? "#22C55E" : "#3B82F6",
                color: "#fff",
              }}
            >
              {submitting ? (
                <Loader2 size={14} className="mr-2 animate-spin" />
              ) : success ? (
                <CheckCircle size={14} className="mr-2" />
              ) : null}
              {submitting
                ? "Submitting..."
                : success
                  ? "Submitted!"
                  : "Submit Report"}
            </Button>
          )}
        </div>
      </div>

      {parsed && (
        <div className="space-y-3">
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#9AA6B2]">
            Parsed Preview
          </h3>

          <CollapsibleSection
            title="Sectors"
            count={parsed.sectorRatings.length}
          >
            {parsed.sectorRatings.length === 0 ? (
              <p className="text-xs text-[#7E8A97]">No sectors detected.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {parsed.sectorRatings.map((s) => (
                  <div
                    key={s.sector}
                    className="flex items-center justify-between text-xs px-2 py-1.5 rounded"
                    style={{ background: "#151D27" }}
                  >
                    <span className="text-[#E7EEF6]">{s.sector}</span>
                    <span
                      className="font-bold uppercase text-[10px]"
                      style={{ color: classColors[s.classification] }}
                    >
                      {s.classification}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CollapsibleSection>

          <CollapsibleSection
            title="Stock Ideas"
            count={parsed.stockIdeas.length}
          >
            {parsed.stockIdeas.length === 0 ? (
              <p className="text-xs text-[#7E8A97]">No stocks detected.</p>
            ) : (
              <div className="space-y-1">
                {parsed.stockIdeas.map((s) => (
                  <div
                    key={s.ticker}
                    className="flex items-center gap-3 text-xs px-2 py-1.5 rounded"
                    style={{ background: "#151D27" }}
                  >
                    <span className="font-mono font-bold text-[#E7EEF6] w-24">
                      {s.ticker}
                    </span>
                    <span
                      className="font-bold uppercase text-[10px]"
                      style={{ color: ratingColors[s.rating] }}
                    >
                      {s.rating}
                    </span>
                    <span className="font-mono text-[#9AA6B2]">
                      Score: {Number(s.score)}
                    </span>
                    {s.targetPrice > 0 && (
                      <span className="font-mono text-[#7E8A97]">
                        Target: ₹{s.targetPrice}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CollapsibleSection>

          <CollapsibleSection
            title="Macro Signals"
            count={parsed.macroSignals.length}
          >
            {parsed.macroSignals.length === 0 ? (
              <p className="text-xs text-[#7E8A97]">No signals detected.</p>
            ) : (
              <div className="space-y-1.5">
                {parsed.macroSignals.map((sig, i) => (
                  <div
                    key={`${sig.category}-${i}`}
                    className="flex gap-2 text-xs"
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
                    <span className="text-[#9AA6B2] leading-snug">
                      {sig.detail.substring(0, 100)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CollapsibleSection>

          <CollapsibleSection title="Scenarios" count={3}>
            <div className="flex gap-4 text-sm">
              <div>
                <span className="text-[#F5B942] font-bold">Base: </span>
                <span className="font-mono text-[#E7EEF6]">
                  {Number(parsed.scenarioProbs.base)}%
                </span>
              </div>
              <div>
                <span className="text-[#22C55E] font-bold">Bull: </span>
                <span className="font-mono text-[#E7EEF6]">
                  {Number(parsed.scenarioProbs.bull)}%
                </span>
              </div>
              <div>
                <span className="text-[#EF4444] font-bold">Bear: </span>
                <span className="font-mono text-[#E7EEF6]">
                  {Number(parsed.scenarioProbs.bear)}%
                </span>
              </div>
            </div>
          </CollapsibleSection>

          {parsed.keyDataPoints.length > 0 && (
            <CollapsibleSection
              title="Key Data Points"
              count={parsed.keyDataPoints.length}
            >
              <div className="grid grid-cols-2 gap-2">
                {parsed.keyDataPoints.map((dp) => (
                  <div
                    key={dp.key}
                    className="flex justify-between text-xs px-2 py-1 rounded"
                    style={{ background: "#151D27" }}
                  >
                    <span className="text-[#7E8A97]">{dp.key}</span>
                    <span className="font-mono text-[#E7EEF6]">{dp.value}</span>
                  </div>
                ))}
              </div>
            </CollapsibleSection>
          )}
        </div>
      )}
    </div>
  );
}
