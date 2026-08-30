import React from "react";
import { useCyberRisk } from "../../context/CyberRiskContext";
import { formatINR, formatPct, getSeverityBadgeClass } from "../../utils/formatters";
import { RISK_TREND_DATA } from "../../data/cyberData";
import {
  ShieldAlert,
  Server,
  DollarSign,
  TrendingDown,
  TrendingUp,
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lock,
  Layers,
  Sparkles,
} from "lucide-react";

export const ExecutiveDashboard: React.FC = () => {
  const {
    assets,
    vulnerabilities,
    currentRiskScore,
    currentFinancialExposureINR,
    baselineRiskScore,
    baselineFinancialExposureINR,
    criticalAssetsCount,
    highRiskVulnsCount,
    setActiveTab,
    selectedInvestmentIds,
    investments,
    optimalResult,
  } = useCyberRisk();

  const riskReducedPts = baselineRiskScore - currentRiskScore;
  const financialReductionINR = baselineFinancialExposureINR - currentFinancialExposureINR;
  const reductionPct = baselineFinancialExposureINR > 0 
    ? (financialReductionINR / baselineFinancialExposureINR) * 100 
    : 0;

  // Top Risk Contributors sorted by financial exposure
  const topRiskContributors = [...assets]
    .sort((a, b) => b.financialExposureINR - a.financialExposureINR)
    .slice(0, 4);

  return (
    <div className="space-y-6 pb-12">
      {/* Estimation Notice Banner */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3 px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs text-slate-400">
        <div className="flex items-start md:items-center gap-2.5">
          <Activity className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5 md:mt-0" />
          <span>
            <strong className="text-slate-200 font-semibold">FAIR-Inspired Risk Quantification:</strong> CyberRisk AI uses a FAIR-inspired financial risk model. Expected Annual Loss is conceptually calculated as <span className="text-cyan-300 font-mono font-medium">Annualized Rate of Occurrence (ARO) × Single Loss Expectancy (SLE)</span>. In this prototype, this is implemented as <span className="text-cyan-300 font-medium">estimated incident probability × estimated financial impact</span>. All values are probabilistic estimates.
          </span>
        </div>
        <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2.5 py-1 rounded border border-slate-700 whitespace-nowrap self-start md:self-auto">
          Currency: Indian Rupee (₹) &bull; Actuarial Estimates
        </span>
      </div>

      {/* Top 4 Core Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Enterprise Risk Score */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Enterprise Risk Score</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
              <Activity className="w-4 h-4 text-amber-400" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-slate-100">{currentRiskScore}</span>
            <span className="text-sm font-medium text-slate-500">/100</span>
            <span className={`text-xs px-2 py-0.5 rounded font-semibold font-mono ml-auto ${
              currentRiskScore >= 75 ? "bg-rose-500/15 text-rose-300 border border-rose-500/30" : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
            }`}>
              {currentRiskScore >= 75 ? "CRITICAL RISK" : "ELEVATED"}
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-400">Baseline: {baselineRiskScore}/100</span>
            {riskReducedPts > 0 ? (
              <span className="text-emerald-400 font-mono font-medium flex items-center gap-0.5">
                <TrendingDown className="w-3.5 h-3.5" /> -{riskReducedPts} pts mitigated
              </span>
            ) : (
              <span className="text-amber-400 font-mono font-medium">Unmitigated baseline</span>
            )}
          </div>
        </div>

        {/* Card 2: Estimated Annual Financial Exposure */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Est. Annual Exposure</span>
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-rose-400" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-rose-400">
              {formatINR(currentFinancialExposureINR)}
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-400">Potential loss/yr</span>
            {financialReductionINR > 0 ? (
              <span className="text-emerald-400 font-mono font-medium flex items-center gap-0.5">
                <TrendingDown className="w-3.5 h-3.5" /> -{formatINR(financialReductionINR)}
              </span>
            ) : (
              <span className="text-slate-500 font-mono">100% at risk</span>
            )}
          </div>
        </div>

        {/* Card 3: Critical Enterprise Assets */}
        <div 
          onClick={() => setActiveTab("assets")}
          className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 relative overflow-hidden group hover:border-cyan-500/40 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Critical Assets</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center group-hover:bg-cyan-500/20 transition-all">
              <Server className="w-4 h-4 text-cyan-400" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold font-mono text-slate-100">{criticalAssetsCount}</span>
            <span className="text-xs text-slate-400">of {assets.length} mapped</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 group-hover:text-cyan-300">
            <span>Payment, DB, IAM</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Card 4: High Risk Vulnerabilities */}
        <div 
          onClick={() => setActiveTab("vulnerabilities")}
          className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 relative overflow-hidden group hover:border-rose-500/40 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">High Risk CVEs</span>
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center group-hover:bg-rose-500/20 transition-all">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold font-mono text-rose-300">{highRiskVulnsCount}</span>
            <span className="text-xs font-mono text-rose-400/90 font-medium">3 Weaponized</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 group-hover:text-rose-300">
            <span>RegreSSHion, MOVEit</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* Before vs After Risk Comparison Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900/95 to-slate-950 border border-cyan-500/30 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                Security Posture Comparison
              </span>
              <span className="text-xs text-slate-400">Baseline vs Active Mitigations</span>
            </div>
            <h2 className="text-lg font-bold text-slate-100">
              Quantified Risk Reduction: <span className="text-emerald-400">{formatPct(reductionPct)} Decrease</span> in Financial Exposure
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl mt-1">
              Active mitigations ({selectedInvestmentIds.length} security controls deployed) reduce potential enterprise losses from{" "}
              <strong className="text-rose-300">{formatINR(baselineFinancialExposureINR)}</strong> down to{" "}
              <strong className="text-emerald-300">{formatINR(currentFinancialExposureINR)}</strong> annually.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-slate-950/70 p-3.5 px-5 rounded-xl border border-slate-800">
            {/* Before */}
            <div className="text-center">
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Before Mitigation</div>
              <div className="text-xl font-bold font-mono text-rose-400 mt-0.5">{baselineRiskScore}/100</div>
              <div className="text-[11px] text-slate-400 font-mono">{formatINR(baselineFinancialExposureINR)}</div>
            </div>

            {/* Arrow & Delta */}
            <div className="flex flex-col items-center px-2">
              <ArrowRight className="w-5 h-5 text-cyan-400" />
              <span className="text-[10px] font-mono text-emerald-400 font-bold mt-1">
                -{riskReducedPts > 0 ? riskReducedPts : 0} pts
              </span>
            </div>

            {/* After */}
            <div className="text-center">
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Current Posture</div>
              <div className="text-xl font-bold font-mono text-emerald-400 mt-0.5">{currentRiskScore}/100</div>
              <div className="text-[11px] text-slate-400 font-mono">{formatINR(currentFinancialExposureINR)}</div>
            </div>

            {/* Action button */}
            <button
              onClick={() => setActiveTab("investment-optimizer")}
              className="ml-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-3.5 py-2 rounded-lg text-xs transition-all shadow-md shadow-cyan-500/20 cursor-pointer shrink-0"
            >
              Optimize Budget
            </button>
          </div>
        </div>

        {/* Active controls pill bar */}
        <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
            <Lock className="w-3 h-3 text-cyan-400" /> Active Controls:
          </span>
          {selectedInvestmentIds.length === 0 ? (
            <span className="text-xs text-amber-400/90 italic">No security investments selected. System running in raw baseline state.</span>
          ) : (
            selectedInvestmentIds.map((id) => {
              const inv = investments.find((i) => i.id === id);
              if (!inv) return null;
              return (
                <span
                  key={id}
                  className="bg-slate-800/90 text-slate-200 border border-slate-700/80 text-[11px] px-2.5 py-1 rounded-md flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  <span>{inv.name.split("(")[0]}</span>
                  <span className="text-emerald-400 font-mono text-[10px]">(-{inv.riskReductionPct}%)</span>
                </span>
              );
            })
          )}
        </div>
      </div>

      {/* Grid: Risk Trend Chart & Top Risk Contributors */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols: 6-Month Risk Trend & Benchmark */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  Enterprise Risk Trend (6 Months)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Historical quantification vs FinTech Industry Peer Benchmark
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
                  <span className="text-slate-300">Org Risk Score</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-500"></span>
                  <span className="text-slate-400">Peer Benchmark</span>
                </div>
              </div>
            </div>

            {/* SVG Interactive Trend Visualizer */}
            <div className="h-56 mt-4 relative flex items-end justify-between px-2 pt-6">
              {/* Horizontal grid lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
                <div className="border-b border-slate-500 w-full text-[9px] text-slate-400 font-mono">100</div>
                <div className="border-b border-slate-500 w-full text-[9px] text-slate-400 font-mono">75</div>
                <div className="border-b border-slate-500 w-full text-[9px] text-slate-400 font-mono">50</div>
                <div className="border-b border-slate-500 w-full text-[9px] text-slate-400 font-mono">25</div>
                <div className="border-b border-slate-500 w-full text-[9px] text-slate-400 font-mono">0</div>
              </div>

              {/* Bars and Data Points */}
              {RISK_TREND_DATA.map((item, idx) => {
                const heightPct = (item.riskScore / 100) * 100;
                const benchHeightPct = (item.industryBenchmark / 100) * 100;
                const isLatest = idx === RISK_TREND_DATA.length - 1;

                return (
                  <div key={item.month} className="flex-1 flex flex-col items-center relative z-10 group h-full justify-end px-2">
                    {/* Tooltip on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-slate-950 border border-slate-700 text-[10px] font-mono px-2 py-1 rounded shadow-lg text-cyan-200 pointer-events-none whitespace-nowrap z-30">
                      {item.month}: Risk {item.riskScore} | Est. {formatINR(item.financialExposureLakhs * 100000)}
                    </div>

                    <div className="w-full flex items-end justify-center gap-1.5 h-44">
                      {/* Peer bar */}
                      <div
                        style={{ height: `${benchHeightPct}%` }}
                        className="w-2.5 bg-slate-700/60 rounded-t transition-all group-hover:bg-slate-600"
                        title={`Benchmark: ${item.industryBenchmark}`}
                      ></div>

                      {/* Org Risk bar */}
                      <div
                        style={{ height: `${isLatest ? (currentRiskScore / 100) * 100 : heightPct}%` }}
                        className={`w-4 rounded-t transition-all relative ${
                          isLatest
                            ? "bg-gradient-to-t from-cyan-600 to-cyan-400 shadow-md shadow-cyan-500/20"
                            : "bg-gradient-to-t from-blue-700/80 to-blue-500/80"
                        }`}
                      >
                        {isLatest && (
                          <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-bold font-mono text-cyan-300">
                            {currentRiskScore}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Month label */}
                    <span className={`text-[11px] font-mono mt-2 ${isLatest ? "text-cyan-300 font-bold" : "text-slate-400"}`}>
                      {item.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>6-Month Trend: <strong>-13.6% reduction</strong></span>
            <span className="font-mono text-cyan-400">Industry Gap: +16 pts vs Benchmark</span>
          </div>
        </div>

        {/* Right 5 cols: Top Risk Contributors */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Top Risk Contributors
              </h3>
              <button
                onClick={() => setActiveTab("assets")}
                className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1 cursor-pointer"
              >
                View all <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Enterprise assets with the highest financial exposure
            </p>

            <div className="space-y-3">
              {topRiskContributors.map((asset, index) => {
                const exposureRatio = (asset.financialExposureINR / baselineFinancialExposureINR) * 100;

                return (
                  <div
                    key={asset.id}
                    onClick={() => setActiveTab("assets")}
                    className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 font-mono text-[10px] flex items-center justify-center font-bold">
                          {index + 1}
                        </span>
                        <span className="text-xs font-semibold text-slate-200">{asset.name}</span>
                      </div>
                      <span className="text-xs font-bold font-mono text-rose-400">
                        {formatINR(asset.financialExposureINR)}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mb-1.5">
                      <div
                        className="bg-gradient-to-r from-amber-500 to-rose-500 h-full rounded-full"
                        style={{ width: `${Math.min(100, exposureRatio * 2)}%` }}
                      ></div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>Valuation: {formatINR(asset.businessValueINR)}</span>
                      <span className="font-mono text-slate-400">{asset.associatedCVEs.join(", ")}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-400">Concentration Risk</span>
            <span className="text-amber-400 font-semibold">Top 2 assets account for 63% of exposure</span>
          </div>
        </div>
      </div>
    </div>
  );
};
