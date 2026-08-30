import React from "react";
import { useCyberRisk } from "../../context/CyberRiskContext";
import { ActiveTab } from "../../types";
import {
  LayoutDashboard,
  Server,
  ShieldAlert,
  Calculator,
  TrendingUp,
  Sliders,
  Sparkles,
  ShieldCheck,
  Zap,
  FileCheck2,
  FileText,
  Link2,
  X,
} from "lucide-react";
import { formatINR } from "../../utils/formatters";

interface NavItem {
  id: ActiveTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Executive Dashboard", icon: LayoutDashboard },
  { id: "assets", label: "Assets", icon: Server },
  { id: "vulnerabilities", label: "Vulnerabilities", icon: ShieldAlert, badge: "6 Active" },
  { id: "risk-analysis", label: "Risk Analysis", icon: Calculator },
  { id: "investment-optimizer", label: "Investment Optimizer", icon: TrendingUp, badge: "AI Solver" },
  { id: "scenario-simulator", label: "Scenario Simulator", icon: Sliders },
  { id: "ai-assistant", label: "AI Risk Assistant", icon: Sparkles, badge: "Gemini" },
  { id: "compliance", label: "Compliance", icon: FileCheck2, badge: "77% Avg" },
  { id: "blockchain-audit", label: "Blockchain Audit Trail", icon: Link2, badge: "Ledger" },
  { id: "reports", label: "Reports", icon: FileText, badge: "Audit" },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const { activeTab, setActiveTab, currentRiskScore, currentFinancialExposureINR, highRiskVulnsCount } = useCyberRisk();

  const handleNavClick = (id: ActiveTab) => {
    setActiveTab(id);
    if (onClose) {
      onClose();
    }
  };

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 p-0.5 shadow-lg shadow-cyan-500/20 flex items-center justify-center shrink-0">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-bold text-slate-100 tracking-tight text-base font-mono">CyberRisk</span>
              <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">AI</span>
            </div>
            <p className="text-[11px] text-slate-400 tracking-tight">Risk Quantification</p>
          </div>
        </div>

        {isMobile && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 border border-slate-700/60 transition-colors"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Quantification Engine
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all group cursor-pointer ${
                isActive
                  ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm shadow-cyan-500/10 font-semibold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent"
              }`}
            >
              <div className="flex items-center space-x-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? "text-cyan-400" : "text-slate-400 group-hover:text-slate-300"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono shrink-0 ml-2 ${
                    isActive
                      ? "bg-cyan-400/20 text-cyan-200 border border-cyan-400/40"
                      : "bg-slate-800 text-slate-400 border border-slate-700/50"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Real-time Enterprise Telemetry Widget */}
      <div className="p-3 m-3 rounded-xl bg-slate-950/70 border border-slate-800/80 shrink-0">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 flex items-center gap-1">
            <Zap className="w-3 h-3 text-cyan-400" /> Live Posture
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-left">
          <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800/50">
            <div className="text-[10px] text-slate-400">Risk Score</div>
            <div className="text-sm font-bold font-mono text-amber-400">
              {currentRiskScore}<span className="text-[10px] text-slate-400 font-normal">/100</span>
            </div>
          </div>
          <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800/50">
            <div className="text-[10px] text-slate-400">Est. Exposure</div>
            <div className="text-sm font-bold font-mono text-rose-400 truncate">
              {formatINR(currentFinancialExposureINR)}
            </div>
          </div>
        </div>

        <div className="mt-2 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400">
          <span>Unpatched Threats:</span>
          <span className="font-mono text-rose-300 font-bold">{highRiskVulnsCount} CVEs</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* 1. Desktop Permanent Sidebar (visible on md screens and above, hidden on mobile) */}
      <aside className="hidden md:flex w-64 bg-slate-900/90 border-r border-slate-800/80 flex-col shrink-0 h-screen sticky top-0 backdrop-blur-md select-none">
        {renderSidebarContent(false)}
      </aside>

      {/* 2. Mobile Drawer Backdrop (below 768px) */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 md:hidden transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* 3. Mobile Slide-out Drawer (below 768px) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-slate-900 border-r border-slate-800/80 flex flex-col h-full shadow-2xl transition-transform duration-300 ease-in-out md:hidden ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {renderSidebarContent(true)}
      </aside>
    </>
  );
};

