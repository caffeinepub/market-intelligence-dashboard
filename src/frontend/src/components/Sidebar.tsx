import {
  BarChart3,
  FileText,
  GitBranch,
  Layers,
  LayoutDashboard,
  PenLine,
  PieChart,
  Radio,
  Settings,
  TrendingUp,
  Zap,
} from "lucide-react";

export type PageId =
  | "dashboard"
  | "daily-entry"
  | "sector-view"
  | "reports"
  | "stock-ideas"
  | "signal-feed"
  | "transmission"
  | "trends"
  | "sector-impact"
  | "capital-allocation";

type NavSection = {
  key: string;
  label?: string;
  items: {
    id: PageId;
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
  }[];
};

const navSections: NavSection[] = [
  {
    key: "core",
    items: [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { id: "daily-entry", label: "Daily Entry", icon: PenLine },
      { id: "sector-view", label: "Sector View", icon: BarChart3 },
      { id: "reports", label: "Reports", icon: FileText },
      { id: "stock-ideas", label: "Stock Ideas", icon: TrendingUp },
      { id: "signal-feed", label: "Signal Feed", icon: Radio },
    ],
  },
  {
    key: "analysis",
    label: "ANALYSIS",
    items: [
      { id: "transmission", label: "Transmission Map", icon: GitBranch },
      { id: "trends", label: "Trend Identification", icon: TrendingUp },
      { id: "sector-impact", label: "Sector Impact", icon: Layers },
      { id: "capital-allocation", label: "Capital Allocation", icon: PieChart },
    ],
  },
];

interface SidebarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

export function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  return (
    <aside
      className="fixed top-0 left-0 h-screen w-[220px] flex flex-col z-30"
      style={{
        background: "linear-gradient(180deg, #0E1622 0%, #111B28 100%)",
        borderRight: "1px solid #273241",
      }}
    >
      {/* Logo */}
      <div className="px-5 py-5 flex items-center gap-3 border-b border-[#273241]">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg, #2EA8FF 0%, #3B82F6 100%)",
          }}
        >
          <Zap size={16} className="text-white" />
        </div>
        <div>
          <div className="text-sm font-bold text-[#E7EEF6] tracking-tight">
            MarketIQ
          </div>
          <div className="text-[10px] text-[#9AA6B2] tracking-widest uppercase">
            Intelligence
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        {navSections.map((section, sIdx) => (
          <div key={section.key} className={sIdx > 0 ? "mt-4" : ""}>
            {section.label && (
              <div className="px-3 pb-1.5">
                <span className="text-[9px] font-bold tracking-widest uppercase text-[#4A5568]">
                  {section.label}
                </span>
              </div>
            )}
            <div className="space-y-0.5">
              {section.items.map(({ id, label, icon: Icon }) => {
                const isActive = currentPage === id;
                return (
                  <button
                    key={id}
                    type="button"
                    data-ocid={`sidebar.${id}.link`}
                    onClick={() => onNavigate(id)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all duration-150"
                    style={{
                      background: isActive ? "#1B2430" : "transparent",
                      color: isActive ? "#E7EEF6" : "#7E8A97",
                      borderLeft: isActive
                        ? "2px solid #3B82F6"
                        : "2px solid transparent",
                    }}
                  >
                    <Icon size={15} />
                    <span className="text-sm font-medium">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-[#273241]">
        <button
          type="button"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all duration-150"
          style={{ color: "#7E8A97" }}
        >
          <Settings size={15} />
          <span className="text-sm font-medium">Settings</span>
        </button>
        <div className="mt-3 px-3">
          <p className="text-[10px] text-[#4A5568]">MarketIQ v1.0</p>
          <p className="text-[10px] text-[#4A5568]">Powered by ICP</p>
        </div>
      </div>
    </aside>
  );
}
