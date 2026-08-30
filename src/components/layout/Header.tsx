import React from "react";
import { useCyberRisk } from "../../context/CyberRiskContext";
import { formatINR } from "../../utils/formatters";
import {
  TrendingDown,
  Sparkles,
  Sliders,
  Menu,
} from "lucide-react";

interface HeaderProps {
  onOpenMobileNav?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileNav }) => {
  const {
    activeTab,
    setActiveTab,
    currentRiskScore,
    currentFinancialExposureINR,
    baselineRiskScore,
    baselineFinancialExposureINR,
  } = useCyberRisk();

  const getTabTitle = () => {
    switch (activeTab) {
      case "dashboard":
        return {
          title: "Executive Dashboard",
          subtitle: "Continuous enterprise cyber risk quantification & financial exposure metrics",
        };
      case "assets":
        return {
          title: "Critical Enterprise Assets",
          subtitle: "Asset inventory, criticality tiering, and estimated financial exposures",
        };
      case "vulnerabilities":
        return {
          title: "Vulnerability Intelligence & CVEs",
          subtitle: "CVSS severity scores, weaponized exploit status, and asset impact mapping",
        };
      case "risk-analysis":
        return {
          title: "Quantitative Risk Analysis",
          subtitle: "Explainable FAIR loss model: Severity × Criticality × Exposure × Control Weakness",
        };
      case "investment-optimizer":
        return {
          title: "Cyber Investment Optimizer",
          subtitle: "Algorithmic budget allocation maximizing cyber risk reduction & ROSI",
        };
      case "scenario-simulator":
        return {
          title: "Scenario Simulator",
          subtitle: "Interactive what-if defense posture testing and remediation delay impact",
        };
      case "ai-assistant":
        return {
          title: "AI Cyber Risk Assistant",
          subtitle: "Conversational risk advisory powered by Gemini 3.7 & FAIR quantification",
        };
      case "compliance":
        return {
          title: "Cybersecurity Compliance Dashboard",
          subtitle: "Multi-framework control mapping across NIST CSF 2.0, ISO/IEC 27001, and CIS Controls v8",
        };
      case "blockchain-audit":
        return {
          title: "Blockchain Audit Trail",
          subtitle: "Tamper-evident cryptographic ledger of security decisions, optimizations & compliance proofs",
        };
      case "reports":
        return {
          title: "Cyber Risk & Actuarial Reports",
          subtitle: "Executive briefing packages, FAIR loss distributions, and compliance audit dossiers",
        };
      default:
        return {
          title: "Executive Dashboard",
          subtitle: "Continuous enterprise cyber risk quantification & financial exposure metrics",
        };
    }
  };

  const { title, subtitle } = getTabTitle();
  const riskReduced = baselineRiskScore - currentRiskScore;
  const exposureReduced = baselineFinancialExposureINR - currentFinancialExposureINR;

  return (
    <header className="bg-slate-900/60 border-b border-slate-800/80 px-4 py-3 sm:px-5 sm:py-3.5 md:px-6 md:py-4 backdrop-blur-md sticky top-0 z-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4">
        {/* Title & Hamburger Row */}
        <div className="flex items-center gap-3">
          {/* Mobile Hamburger Button */}
          {onOpenMobileNav && (
            <button
              onClick={onOpenMobileNav}
              className="md:hidden p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/80 flex items-center justify-center shrink-0 transition-colors"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5 text-cyan-400" />
            </button>
          )}

          <div className="min-w-0 flex-1">
            <h1 className="text-lg md:text-xl font-bold text-slate-100 tracking-tight flex items-center gap-2 truncate">
              {title}
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 break-words leading-relaxed">{subtitle}</p>
          </div>
        </div>

        {/* Live Top Telemetry Bar */}
        <div className="flex items-center flex-wrap gap-2 sm:gap-2.5">
          {/* Estimated Annual Loss Metric */}
          <div className="bg-slate-950/80 px-2.5 py-1.5 sm:px-3 rounded-lg border border-slate-800 flex items-center gap-1.5 sm:gap-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Est. Annual Loss:
            </span>
            <span className="text-xs font-bold font-mono text-rose-400">
              {formatINR(currentFinancialExposureINR)}
            </span>
            {exposureReduced > 0 && (
              <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-0.5">
                <TrendingDown className="w-2.5 h-2.5" />
                -{formatINR(exposureReduced)}
              </span>
            )}
          </div>

          {/* Enterprise Risk Score Metric */}
          <div className="bg-slate-950/80 px-2.5 py-1.5 sm:px-3 rounded-lg border border-slate-800 flex items-center gap-1.5 sm:gap-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Risk Score:
            </span>
            <span
              className={`text-xs font-bold font-mono px-1.5 py-0.5 rounded ${
                currentRiskScore >= 75
                  ? "bg-rose-500/20 text-rose-300"
                  : currentRiskScore >= 50
                  ? "bg-amber-500/20 text-amber-300"
                  : "bg-emerald-500/20 text-emerald-300"
              }`}
            >
              {currentRiskScore}/100
            </span>
            {riskReduced > 0 && (
              <span className="text-[10px] text-emerald-400 font-mono">
                (-{riskReduced} pts)
              </span>
            )}
          </div>

          {/* Quick AI Trigger */}
          {activeTab !== "ai-assistant" && (
            <button
              onClick={() => setActiveTab("ai-assistant")}
              className="flex items-center gap-1.5 bg-gradient-to-r from-cyan-600/30 to-blue-600/30 hover:from-cyan-600/50 hover:to-blue-600/50 text-cyan-300 border border-cyan-500/40 px-2.5 py-1.5 sm:px-3 rounded-lg text-xs font-medium transition-all shadow-sm shadow-cyan-500/10 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span className="whitespace-nowrap">Ask AI Risk Advisor</span>
            </button>
          )}

          {/* Quick Simulator Trigger */}
          {activeTab !== "scenario-simulator" && (
            <button
              onClick={() => setActiveTab("scenario-simulator")}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-2.5 py-1.5 sm:px-3 rounded-lg text-xs font-medium transition-all cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5 text-slate-300" />
              <span className="whitespace-nowrap">Test Scenarios</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
