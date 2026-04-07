import { Bell, User } from "lucide-react";
import { useEffect, useState } from "react";
import type { PageId } from "./Sidebar";

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: "Market Intelligence Dashboard",
  "daily-entry": "Daily Entry",
  "sector-view": "Sector View",
  reports: "Monthly / Quarterly Reports",
  "stock-ideas": "Stock Ideas Tracker",
  "signal-feed": "Signal Feed",
  transmission: "Transmission Mapping",
  trends: "Trend Identification",
  "sector-impact": "Sector Impact Analysis",
  "capital-allocation": "Capital Allocation Matrix",
};

interface HeaderProps {
  currentPage: PageId;
}

export function Header({ currentPage }: HeaderProps) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const dateStr = now.toLocaleDateString("en-IN", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const timeStr = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <header
      className="h-14 flex items-center justify-between px-6 sticky top-0 z-20"
      style={{ background: "#0B0F14", borderBottom: "1px solid #273241" }}
    >
      <div>
        <h1 className="text-base font-bold text-[#E7EEF6] leading-tight">
          {PAGE_TITLES[currentPage]}
        </h1>
        <p className="text-[11px] text-[#7E8A97]">
          {dateStr} &middot; {timeStr}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#1B2430] transition-colors"
          style={{ border: "1px solid #273241" }}
        >
          <Bell size={14} className="text-[#9AA6B2]" />
        </button>
        <div
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg"
          style={{ border: "1px solid #273241", background: "#151D27" }}
        >
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center"
            style={{ background: "#1B2430", border: "1px solid #273241" }}
          >
            <User size={12} className="text-[#9AA6B2]" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-[#E7EEF6]">
              Analyst
            </div>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
              <span className="text-[10px] text-[#7E8A97]">online</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
