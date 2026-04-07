import { Toaster } from "@/components/ui/sonner";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { backend } from "./backend-client";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import type { PageId } from "./components/Sidebar";
import { CapitalAllocation } from "./pages/CapitalAllocation";
import { DailyEntry } from "./pages/DailyEntry";
import { Dashboard } from "./pages/Dashboard";
import { Reports } from "./pages/Reports";
import { SectorImpact } from "./pages/SectorImpact";
import { SectorView } from "./pages/SectorView";
import { SignalFeed } from "./pages/SignalFeed";
import { StockIdeas } from "./pages/StockIdeas";
import { TransmissionMap } from "./pages/TransmissionMap";
import { TrendIdentification } from "./pages/TrendIdentification";
import { getSampleReports } from "./utils/sampleData";

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>("dashboard");
  const [seeding, setSeeding] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const count = await backend.getReportsCount();
        if (count === 0n) {
          const samples = getSampleReports();
          for (const s of samples) {
            await backend.submitReport(s);
          }
        }
      } catch (e) {
        console.error("Seeding error:", e);
      } finally {
        setSeeding(false);
      }
    })();
  }, []);

  const pages: Record<PageId, React.ReactNode> = {
    dashboard: <Dashboard />,
    "daily-entry": <DailyEntry />,
    "sector-view": <SectorView />,
    reports: <Reports />,
    "stock-ideas": <StockIdeas />,
    "signal-feed": <SignalFeed />,
    transmission: <TransmissionMap />,
    trends: <TrendIdentification />,
    "sector-impact": <SectorImpact />,
    "capital-allocation": <CapitalAllocation />,
  };

  if (seeding) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0B0F14]">
        <div className="text-center">
          <Loader2
            size={28}
            className="animate-spin text-[#3B82F6] mx-auto mb-3"
          />
          <p className="text-sm text-[#9AA6B2] font-medium">
            Initializing MarketIQ...
          </p>
          <p className="text-xs text-[#7E8A97] mt-1">
            Loading sample market data
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0B0F14] overflow-hidden">
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
      <div className="flex-1 flex flex-col ml-[220px] overflow-hidden">
        <Header currentPage={currentPage} />
        <main className="flex-1 overflow-y-auto">{pages[currentPage]}</main>
      </div>
      <Toaster theme="dark" />
    </div>
  );
}
