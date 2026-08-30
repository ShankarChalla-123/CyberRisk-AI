import React, { useState } from "react";
import { useCyberRisk } from "../../context/CyberRiskContext";
import { formatINR, formatPct, calculateRiskScore, getRiskCategory, getSeverityBadgeClass } from "../../utils/formatters";
import {
  Calculator,
  Activity,
  Sliders,
  HelpCircle,
  TrendingDown,
  Info,
  DollarSign,
  Percent,
  Layers,
  ArrowRight,
} from "lucide-react";

export const RiskAnalysisView: React.FC = () => {
  const { riskAnalysisList } = useCyberRisk();

  // Interactive Live Formula Playground State
  const [calcSeverity, setCalcSeverity] = useState<number>(9.8);
  const [calcCriticality, setCalcCriticality] = useState<number>(9.5);
  const [calcExposure, setCalcExposure] = useState<number>(0.85);
  const [calcWeakness, setCalcWeakness] = useState<number>(0.70);
  const [calcAssetValuation, setCalcAssetValuation] = useState<number>(50000000); // ₹5.00 Cr
  const [calcProbabilityPct, setCalcProbabilityPct] = useState<number>(45); // 45% annual probability

  // Calculate live formula output
  const computedScore = calculateRiskScore(calcSeverity, calcCriticality, calcExposure, calcWeakness);
  const computedCategory = getRiskCategory(computedScore);
  const computedSLE = Math.round(calcAssetValuation * (computedScore / 100) * 0.75);
  const computedEAL = Math.round(computedSLE * (calcProbabilityPct / 100));

  return (
    <div className="space-y-6 pb-12">
      {/* Mathematical Formula Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                FAIR Quantitative Framework
              </span>
              <span className="text-xs text-slate-400">Explainable Actuarial Modeling</span>
            </div>
            <h2 className="text-lg font-bold text-slate-100">
              Deterministic Cyber Risk Quantification Equation
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              CyberRisk AI uses a FAIR-inspired financial risk model. Expected Annual Loss is conceptually calculated as <strong className="text-slate-200 font-semibold">Annualized Rate of Occurrence (ARO) × Single Loss Expectancy (SLE)</strong>. In this prototype, this is implemented as <strong className="text-cyan-300 font-semibold">estimated incident probability × estimated financial impact</strong>. All outputs are probabilistic estimates.
            </p>
          </div>

          {/* Equation Box */}
          <div className="bg-slate-950/90 p-4 rounded-xl border border-cyan-500/30 text-center font-mono shrink-0 shadow-lg">
            <div className="text-[10px] text-slate-400 uppercase font-semibold mb-1">Standard Quantification Formulas</div>
            <div className="text-sm font-bold text-cyan-300">
              Risk Score = <span className="text-rose-400">Severity</span> × <span className="text-amber-400">Criticality</span> × <span className="text-blue-400">Exposure</span> × <span className="text-emerald-400">Weakness</span>
            </div>
            <div className="text-xs font-bold text-emerald-400 mt-1.5">
              EAL = ARO × SLE <span className="text-slate-400 font-normal font-sans text-[11px]">(Expected Annual Loss = Rate of Occurrence × Single Loss Expectancy)</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              Prototype Implementation: <span className="text-cyan-300">EAL ≈ Incident Probability × Estimated Financial Impact</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Formula Playground */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-100">
              Interactive Risk Calculator & Sensitivity Tester
            </h3>
          </div>
          <span className="text-xs text-slate-400">Tweak parameters to observe deterministic impact on score & loss</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls: 7 Cols */}
          <div className="lg:col-span-7 space-y-4">
            {/* Severity Slider */}
            <div className="bg-slate-950/60 p-3.5 rounded-lg border border-slate-800/80">
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="font-semibold text-rose-300">1. Vulnerability Severity (CVSS v3.1)</span>
                <span className="font-mono font-bold text-rose-400">{calcSeverity.toFixed(1)} / 10.0</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="10.0"
                step="0.1"
                value={calcSeverity}
                onChange={(e) => setCalcSeverity(parseFloat(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                <span>1.0 (Low)</span>
                <span>7.0 (High)</span>
                <span>10.0 (Critical 0-Day RCE)</span>
              </div>
            </div>

            {/* Criticality Slider */}
            <div className="bg-slate-950/60 p-3.5 rounded-lg border border-slate-800/80">
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="font-semibold text-amber-300">2. Asset Criticality Weight</span>
                <span className="font-mono font-bold text-amber-400">{calcCriticality.toFixed(1)} / 10.0</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="10.0"
                step="0.1"
                value={calcCriticality}
                onChange={(e) => setCalcCriticality(parseFloat(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                <span>Tier 4 (Dev/Test)</span>
                <span>Tier 2 (API/Cluster)</span>
                <span>Tier 1 (Payment & DB)</span>
              </div>
            </div>

            {/* Exposure & Weakness Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-slate-950/60 p-3.5 rounded-lg border border-slate-800/80">
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="font-semibold text-blue-300">3. Exposure Index</span>
                  <span className="font-mono font-bold text-blue-400">{(calcExposure * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={calcExposure}
                  onChange={(e) => setCalcExposure(parseFloat(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer"
                />
                <div className="text-[10px] text-slate-400 mt-1 font-mono">Internet facing vs Air-gapped</div>
              </div>

              <div className="bg-slate-950/60 p-3.5 rounded-lg border border-slate-800/80">
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="font-semibold text-emerald-300">4. Control Weakness</span>
                  <span className="font-mono font-bold text-emerald-400">{(calcWeakness * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={calcWeakness}
                  onChange={(e) => setCalcWeakness(parseFloat(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <div className="text-[10px] text-slate-400 mt-1 font-mono">Unmitigated gap in defenses</div>
              </div>
            </div>

            {/* Business Valuation & Probability */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-slate-950/60 p-3.5 rounded-lg border border-slate-800/80">
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="font-semibold text-slate-300">Asset Valuation</span>
                  <span className="font-mono font-bold text-slate-100">{formatINR(calcAssetValuation)}</span>
                </div>
                <input
                  type="range"
                  min="5000000"
                  max="100000000"
                  step="5000000"
                  value={calcAssetValuation}
                  onChange={(e) => setCalcAssetValuation(parseInt(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>

              <div className="bg-slate-950/60 p-3.5 rounded-lg border border-slate-800/80">
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="font-semibold text-slate-300">Annual Incident Probability (ARO)</span>
                  <span className="font-mono font-bold text-cyan-400">{calcProbabilityPct}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="95"
                  step="5"
                  value={calcProbabilityPct}
                  onChange={(e) => setCalcProbabilityPct(parseInt(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Results: 5 Cols */}
          <div className="lg:col-span-5 bg-slate-950 p-5 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="text-xs uppercase font-bold text-slate-400 tracking-wider mb-3">
                Calculated Quantitative Output
              </div>

              {/* Score Display */}
              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 mb-4 text-center">
                <span className="text-xs text-slate-400 font-semibold uppercase">Computed Risk Score</span>
                <div className="text-4xl font-extrabold font-mono text-slate-100 my-1">
                  {computedScore}<span className="text-sm font-normal text-slate-500">/100</span>
                </div>
                <span className={`text-xs px-2.5 py-0.5 rounded font-bold font-mono ${getSeverityBadgeClass(computedCategory)}`}>
                  {computedCategory.toUpperCase()} RISK TIER
                </span>
              </div>

              {/* Financial Metrics */}
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between items-center bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                  <div>
                    <span className="text-slate-300 font-medium block">Single Loss Expectancy (SLE)</span>
                    <span className="text-[10px] text-slate-400">Est. Impact per Incident</span>
                  </div>
                  <span className="font-mono font-bold text-rose-400">{formatINR(computedSLE)}</span>
                </div>

                <div className="flex justify-between items-center bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                  <div>
                    <span className="text-slate-300 font-medium block">Annualized Rate of Occurrence (ARO)</span>
                    <span className="text-[10px] text-slate-400">Est. Annual Incident Probability</span>
                  </div>
                  <span className="font-mono font-bold text-amber-400">{calcProbabilityPct}% per year</span>
                </div>

                <div className="flex justify-between items-center bg-slate-900/90 p-3 rounded-lg border border-cyan-500/40">
                  <div>
                    <span className="text-slate-200 font-bold block">Expected Annual Loss (EAL)</span>
                    <span className="text-[10px] text-cyan-300/80 font-mono">EAL = ARO × SLE</span>
                  </div>
                  <span className="font-mono text-base font-extrabold text-cyan-300">{formatINR(computedEAL)}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span>All calculations are probabilistic FAIR model estimates and do not represent guaranteed losses.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Risk Analysis Records Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5">
        <h3 className="text-sm font-bold text-slate-100 mb-3 flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          Enterprise Asset & Threat Quantification Matrix
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-[10px] uppercase font-bold text-slate-400 tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-3">Asset</th>
                <th className="py-3 px-3">Vulnerability</th>
                <th className="py-3 px-2 text-center">Sev × Crit × Exp × Weak</th>
                <th className="py-3 px-2 text-center">Risk Score</th>
                <th className="py-3 px-2 text-right">Est. Prob (ARO)</th>
                <th className="py-3 px-3 text-right">Est. Impact (SLE)</th>
                <th className="py-3 px-3 text-right">Est. Annual Loss (EAL)</th>
                <th className="py-3 px-2 text-center">Category</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {riskAnalysisList.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-3 font-sans font-semibold text-slate-200">
                    {item.assetName}
                  </td>
                  <td className="py-3 px-3">
                    <span className="text-cyan-300 font-bold">{item.vulnerabilityCve}</span>
                    <div className="text-[10px] text-slate-400 font-sans truncate max-w-xs">{item.vulnerabilityTitle}</div>
                  </td>
                  <td className="py-3 px-2 text-center text-slate-400 text-[11px]">
                    {item.vulnerabilitySeverityScore} × {item.assetCriticalityWeight} × {item.exposureIndex} × {item.controlWeakness}
                  </td>
                  <td className="py-3 px-2 text-center font-bold text-amber-300 text-sm">
                    {item.computedRiskScore}
                  </td>
                  <td className="py-3 px-2 text-right text-slate-300 font-semibold">
                    {item.probabilityOfIncidentPct}%
                  </td>
                  <td className="py-3 px-3 text-right text-rose-300 font-semibold">
                    {formatINR(item.singleLossExpectancyINR)}
                  </td>
                  <td className="py-3 px-3 text-right text-cyan-300 font-bold">
                    {formatINR(item.expectedAnnualLossINR)}
                  </td>
                  <td className="py-3 px-2 text-center">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${getSeverityBadgeClass(item.riskCategory)}`}>
                      {item.riskCategory}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
