import React, { useState } from "react";
import { useCyberRisk } from "../../context/CyberRiskContext";
import { formatINR, formatPct, calculateROSI } from "../../utils/formatters";
import {
  TrendingUp,
  DollarSign,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Zap,
  ArrowRight,
  Plus,
  Minus,
  Percent,
  Lock,
  Layers,
} from "lucide-react";

const BUDGET_PRESETS = [
  { label: "₹5 Lakh", value: 500000 },
  { label: "₹10 Lakh", value: 1000000 },
  { label: "₹15 Lakh", value: 1500000 },
  { label: "₹20 Lakh", value: 2000000 },
  { label: "₹25 Lakh", value: 2500000 },
  { label: "₹35 Lakh", value: 3500000 },
];

export const InvestmentOptimizerView: React.FC = () => {
  const {
    investments,
    budgetINR,
    setBudgetINR,
    selectedInvestmentIds,
    toggleInvestment,
    setSelectedInvestmentIds,
    optimalResult,
    applyAIRecommendedPackage,
    baselineRiskScore,
    baselineFinancialExposureINR,
  } = useCyberRisk();

  const [customBudgetInput, setCustomBudgetInput] = useState<string>(
    (budgetINR / 100000).toString()
  );

  const handleCustomBudgetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedLakhs = parseFloat(customBudgetInput);
    if (!isNaN(parsedLakhs) && parsedLakhs > 0) {
      setBudgetINR(parsedLakhs * 100000);
    }
  };

  // Calculate stats for currently selected (manual or applied) combination
  const selectedCostINR = selectedInvestmentIds.reduce((sum, id) => {
    const inv = investments.find((i) => i.id === id);
    return sum + (inv ? inv.costINR : 0);
  }, 0);

  let selectedCombinedFactor = 0;
  selectedInvestmentIds.forEach((id) => {
    const inv = investments.find((i) => i.id === id);
    if (inv) {
      const factor = inv.riskReductionPct / 100;
      selectedCombinedFactor = selectedCombinedFactor + factor * (1 - selectedCombinedFactor);
    }
  });

  const selectedRiskAfter = Math.max(12, Math.round(baselineRiskScore * (1 - selectedCombinedFactor)));
  const selectedExposureAfter = Math.round(baselineFinancialExposureINR * (1 - selectedCombinedFactor));
  const selectedAnnualSavings = baselineFinancialExposureINR - selectedExposureAfter;
  const selectedROSI = calculateROSI(selectedAnnualSavings, selectedCostINR);
  const selectedReductionPct = Math.round(selectedCombinedFactor * 1000) / 10;
  const isBudgetExceeded = selectedCostINR > budgetINR;

  return (
    <div className="space-y-6 pb-12">
      {/* Budget Selector & Header */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-cyan-400" /> AI Optimization Engine
              </span>
              <span className="text-xs text-slate-400">Knapsack Max-Risk-Reduction Algorithm</span>
            </div>
            <h2 className="text-xl font-bold text-slate-100">
              Cybersecurity Investment & Budget Optimizer
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Enter your available security budget. The optimizer calculates the mathematically ideal combination of controls to maximize risk reduction and Return on Security Investment (ROSI).
            </p>
          </div>

          {/* Quick Budget Presets */}
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 shrink-0">
            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-2">
              Selected Annual Budget: <strong className="text-cyan-300 font-mono text-xs">{formatINR(budgetINR)}</strong>
            </label>
            <div className="grid grid-cols-3 gap-1.5 mb-3">
              {BUDGET_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  onClick={() => {
                    setBudgetINR(preset.value);
                    setCustomBudgetInput((preset.value / 100000).toString());
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
                    budgetINR === preset.value
                      ? "bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20"
                      : "bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700/60"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Custom Budget Input Form */}
            <form onSubmit={handleCustomBudgetSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-mono">₹</span>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  max="100"
                  placeholder="Custom in Lakhs"
                  value={customBudgetInput}
                  onChange={(e) => setCustomBudgetInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-6 pr-12 py-1 text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
                />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-mono">Lakh</span>
              </div>
              <button
                type="submit"
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-3 py-1 rounded-lg font-medium border border-slate-700 cursor-pointer"
              >
                Set
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* AI Recommendation Summary Box */}
      <div className="bg-gradient-to-br from-cyan-950/40 via-slate-900 to-slate-900/90 border border-cyan-500/40 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-cyan-500 text-slate-950">
                AI Optimal Portfolio Recommendation
              </span>
              <span className="text-xs text-cyan-300 font-mono font-medium">
                Budget: {formatINR(budgetINR)}
              </span>
            </div>

            <h3 className="text-base font-bold text-slate-100">
              Recommended: {optimalResult.recommendedIds.length} Investments ({formatINR(optimalResult.totalCostINR)})
            </h3>

            <div className="flex flex-wrap gap-2 pt-1">
              {optimalResult.recommendedIds.map((id) => {
                const inv = investments.find((i) => i.id === id);
                if (!inv) return null;
                return (
                  <span
                    key={id}
                    className="bg-cyan-950/80 border border-cyan-500/50 text-cyan-200 text-xs font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                    {inv.name.split("(")[0]} ({formatINR(inv.costINR)})
                  </span>
                );
              })}
            </div>
          </div>

          {/* Quick Apply Button */}
          <button
            onClick={applyAIRecommendedPackage}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-5 py-3 rounded-xl text-xs transition-all shadow-lg shadow-cyan-500/20 cursor-pointer shrink-0 flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4 fill-current" />
            Apply Recommended Package
          </button>
        </div>

        {/* 6 Key Comparison KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          {/* Total Budget */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Budget</span>
            <div className="text-sm font-bold font-mono text-slate-200 mt-0.5">{formatINR(budgetINR)}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Utilized: {formatINR(optimalResult.totalCostINR)}</div>
          </div>

          {/* Risk Before */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Risk Before</span>
            <div className="text-sm font-bold font-mono text-rose-400 mt-0.5">{optimalResult.riskBefore} / 100</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Baseline score</div>
          </div>

          {/* Risk After */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Risk After</span>
            <div className="text-sm font-bold font-mono text-emerald-400 mt-0.5">{optimalResult.riskAfter} / 100</div>
            <div className="text-[10px] text-emerald-400 mt-0.5">-{optimalResult.riskBefore - optimalResult.riskAfter} pts drop</div>
          </div>

          {/* Risk Reduction % */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Risk Reduction</span>
            <div className="text-sm font-bold font-mono text-cyan-300 mt-0.5">{formatPct(optimalResult.riskReductionPct)}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Portfolio factor</div>
          </div>

          {/* Financial Loss Reduction */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Annual Loss Saved</span>
            <div className="text-sm font-bold font-mono text-emerald-400 mt-0.5">{formatINR(optimalResult.annualSavingsINR)}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Per annum saving</div>
          </div>

          {/* ROSI */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-cyan-500/30">
            <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">Projected ROSI</span>
            <div className="text-sm font-bold font-mono text-cyan-300 mt-0.5">+{optimalResult.rosiPct}%</div>
            <div className="text-[10px] text-cyan-400/80 mt-0.5">Net return on security</div>
          </div>
        </div>
      </div>

      {/* Available Security Investments Catalog */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              Security Investment Catalog & Manual Selection
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Select or deselect security controls below to compare your custom strategy against the AI optimal recommendation.
            </p>
          </div>

          {/* Live manual total */}
          <div className="flex items-center gap-3 bg-slate-950 p-2 px-3 rounded-lg border border-slate-800 text-xs">
            <span className="text-slate-400">Selected Cost:</span>
            <span className={`font-mono font-bold ${isBudgetExceeded ? "text-rose-400" : "text-emerald-400"}`}>
              {formatINR(selectedCostINR)} / {formatINR(budgetINR)}
            </span>
            {isBudgetExceeded && (
              <span className="text-[10px] text-rose-400 font-semibold">(Budget Exceeded)</span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {investments.map((inv) => {
            const isSelected = selectedInvestmentIds.includes(inv.id);
            const isAIRecommended = optimalResult.recommendedIds.includes(inv.id);

            return (
              <div
                key={inv.id}
                onClick={() => toggleInvestment(inv.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? "bg-slate-950 border-cyan-500/60 shadow-md shadow-cyan-500/10"
                    : "bg-slate-950/50 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-100">{inv.name}</h4>
                        {isAIRecommended && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                            AI Pick
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">{inv.category} &bull; {inv.implementationTimeWeeks} wks rollout</span>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs font-bold font-mono text-cyan-300">{formatINR(inv.costINR)}</div>
                      <div className="text-[10px] font-mono text-emerald-400">-{inv.riskReductionPct}% Risk</div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                    {inv.description}
                  </p>

                  <div className="space-y-1 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80 mb-3 text-[11px] text-slate-300">
                    {inv.keyMitigations.map((m, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3 text-cyan-400 shrink-0" />
                        <span className="truncate">{m}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-[10px] text-slate-400 font-mono">
                    Protects: {inv.targetedAssets.join(", ")}
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleInvestment(inv.id);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                      isSelected
                        ? "bg-cyan-500 text-slate-950"
                        : "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Selected
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" /> Include
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
