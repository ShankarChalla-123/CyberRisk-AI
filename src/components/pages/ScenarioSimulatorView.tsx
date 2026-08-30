import React from "react";
import { useCyberRisk } from "../../context/CyberRiskContext";
import { formatINR, formatPct, getSeverityBadgeClass } from "../../utils/formatters";
import {
  Sliders,
  RotateCcw,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  Flame,
  ShieldCheck,
  Zap,
  Activity,
  Layers,
  ArrowRight,
  Clock,
  Lock,
} from "lucide-react";

export const ScenarioSimulatorView: React.FC = () => {
  const {
    scenarioParams,
    updateScenarioParams,
    resetScenarioParams,
    currentRiskScore,
    currentFinancialExposureINR,
    baselineRiskScore,
    baselineFinancialExposureINR,
    setActiveTab,
  } = useCyberRisk();

  const riskDelta = currentRiskScore - baselineRiskScore;
  const financialExposureDelta = currentFinancialExposureINR - baselineFinancialExposureINR;

  // Quick Preset Scenarios
  const applyPreset = (preset: string) => {
    switch (preset) {
      case "zero_trust":
        updateScenarioParams({
          mfaEnabled: "enforced",
          patchCoveragePct: 90,
          edrCoveragePct: 95,
          networkSegmentation: "microsegmentation",
          backupImmutability: "airgapped_immutable",
          remediationDelayDays: 0,
          activeZeroDayEmergence: false,
        });
        break;
      case "ransomware_surge":
        updateScenarioParams({
          mfaEnabled: "disabled",
          patchCoveragePct: 35,
          edrCoveragePct: 20,
          networkSegmentation: "flat",
          backupImmutability: "traditional",
          remediationDelayDays: 90,
          activeZeroDayEmergence: true,
        });
        break;
      case "patching_lag":
        updateScenarioParams({
          remediationDelayDays: 180,
          patchCoveragePct: 30,
        });
        break;
      case "rapid_hardening":
        updateScenarioParams({
          mfaEnabled: "enforced",
          patchCoveragePct: 85,
          networkSegmentation: "microsegmentation",
          remediationDelayDays: 0,
        });
        break;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Simulator Banner & Live Delta Card */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-cyan-500/40 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" /> What-If Dynamic Simulator
              </span>
              <span className="text-xs text-slate-400">Monte Carlo & Actuarial Sensitivity</span>
            </div>
            <h2 className="text-xl font-bold text-slate-100">
              Cyber Risk & Financial Exposure Scenario Simulator
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Simulate defense posture enhancements, zero-day threat escalations, or vulnerability remediation delays to visualize their immediate impact on Enterprise Risk Score and Financial Exposure.
            </p>
          </div>

          {/* Reset button */}
          <button
            onClick={resetScenarioParams}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Baseline
          </button>
        </div>

        {/* Live Scenario Outcome Delta Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-800/80">
          {/* Baseline Risk */}
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Baseline Risk</span>
            <div className="text-xl font-bold font-mono text-slate-300 mt-0.5">{baselineRiskScore} / 100</div>
            <div className="text-[11px] font-mono text-slate-400 mt-0.5">{formatINR(baselineFinancialExposureINR)}</div>
          </div>

          {/* Simulated Risk Score */}
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Simulated Risk Score</span>
            <div className="text-xl font-bold font-mono text-cyan-300 mt-0.5">{currentRiskScore} / 100</div>
            <div className="text-[11px] font-mono font-semibold flex items-center gap-1 mt-0.5">
              {riskDelta < 0 ? (
                <span className="text-emerald-400 flex items-center gap-0.5">
                  <TrendingDown className="w-3 h-3" /> {riskDelta} pts mitigated
                </span>
              ) : riskDelta > 0 ? (
                <span className="text-rose-400 flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" /> +{riskDelta} pts increased
                </span>
              ) : (
                <span className="text-slate-400">0 pts change</span>
              )}
            </div>
          </div>

          {/* Simulated Annual Loss (EAL) */}
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Simulated Est. Exposure</span>
            <div className="text-xl font-bold font-mono text-rose-400 mt-0.5">
              {formatINR(currentFinancialExposureINR)}
            </div>
            <div className="text-[11px] font-mono font-semibold flex items-center gap-1 mt-0.5">
              {financialExposureDelta < 0 ? (
                <span className="text-emerald-400 flex items-center gap-0.5">
                  <TrendingDown className="w-3 h-3" /> Saved {formatINR(Math.abs(financialExposureDelta))}
                </span>
              ) : financialExposureDelta > 0 ? (
                <span className="text-rose-400 flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" /> Surge +{formatINR(financialExposureDelta)}
                </span>
              ) : (
                <span className="text-slate-400">No delta</span>
              )}
            </div>
          </div>

          {/* Posture Status */}
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-cyan-500/30 flex flex-col justify-between">
            <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">Simulated Posture Tier</span>
            <div className="text-sm font-bold font-mono">
              <span className={`px-2 py-0.5 rounded text-xs ${getSeverityBadgeClass(currentRiskScore >= 75 ? "Critical" : currentRiskScore >= 50 ? "High" : "Low")}`}>
                {currentRiskScore >= 75 ? "CRITICAL EXPOSURE" : currentRiskScore >= 50 ? "MODERATE RISK" : "HARDENED POSTURE"}
              </span>
            </div>
            <div className="text-[10px] text-slate-400">Based on active scenario toggles</div>
          </div>
        </div>
      </div>

      {/* Preset Scenarios Buttons */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
        <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mr-2">
          <Zap className="w-3.5 h-3.5 text-cyan-400" />
          Test Common Threat Scenarios:
        </span>

        <button
          onClick={() => applyPreset("zero_trust")}
          className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 hover:bg-cyan-950 hover:text-cyan-300 text-slate-200 border border-slate-700 transition-all cursor-pointer font-medium"
        >
          🛡️ Zero Trust Hardening
        </button>

        <button
          onClick={() => applyPreset("ransomware_surge")}
          className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 hover:bg-rose-950 hover:text-rose-300 text-slate-200 border border-slate-700 transition-all cursor-pointer font-medium"
        >
          🚨 Ransomware Threat Surge
        </button>

        <button
          onClick={() => applyPreset("patching_lag")}
          className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 hover:bg-amber-950 hover:text-amber-300 text-slate-200 border border-slate-700 transition-all cursor-pointer font-medium"
        >
          ⏳ 180-Day Patching Delay
        </button>

        <button
          onClick={() => applyPreset("rapid_hardening")}
          className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 hover:bg-emerald-950 hover:text-emerald-300 text-slate-200 border border-slate-700 transition-all cursor-pointer font-medium"
        >
          ⚡ Rapid Perimeter Lockdown
        </button>
      </div>

      {/* Simulator Control Sliders and Toggles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: Defensive Controls */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-5">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            Security Defenses & Mitigation Posture
          </h3>

          {/* 1. MFA Status */}
          <div className="bg-slate-950/70 p-3.5 rounded-lg border border-slate-800/80">
            <div className="flex justify-between items-center text-xs mb-2">
              <span className="font-semibold text-slate-200">1. Multi-Factor Authentication (MFA)</span>
              <span className="font-mono text-cyan-300 text-[11px] capitalize">{scenarioParams.mfaEnabled}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "disabled", label: "Disabled" },
                { id: "partial", label: "Partial (50%)" },
                { id: "enforced", label: "100% Enforced" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => updateScenarioParams({ mfaEnabled: opt.id as any })}
                  className={`py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    scenarioParams.mfaEnabled === opt.id
                      ? "bg-cyan-500 text-slate-950 font-bold"
                      : "bg-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-slate-400 mt-2">Enforcing FIDO2 eliminates credential stuffing and SSH bastion takeover.</p>
          </div>

          {/* 2. Patch Coverage Slider */}
          <div className="bg-slate-950/70 p-3.5 rounded-lg border border-slate-800/80">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="font-semibold text-slate-200">2. Patch Coverage SLA</span>
              <span className="font-mono font-bold text-cyan-300">{scenarioParams.patchCoveragePct}% Automated</span>
            </div>
            <input
              type="range"
              min="20"
              max="100"
              step="5"
              value={scenarioParams.patchCoveragePct}
              onChange={(e) => updateScenarioParams({ patchCoveragePct: parseInt(e.target.value) })}
              className="w-full accent-cyan-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
              <span>20% (Severe Backlog)</span>
              <span>60% (Typical)</span>
              <span>100% (Continuous 72h SLA)</span>
            </div>
          </div>

          {/* 3. EDR Coverage Slider */}
          <div className="bg-slate-950/70 p-3.5 rounded-lg border border-slate-800/80">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="font-semibold text-slate-200">3. EDR Fleet Deployment & SOC Triage</span>
              <span className="font-mono font-bold text-cyan-300">{scenarioParams.edrCoveragePct}% Fleet</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={scenarioParams.edrCoveragePct}
              onChange={(e) => updateScenarioParams({ edrCoveragePct: parseInt(e.target.value) })}
              className="w-full accent-cyan-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
              <span>0% (No Behavioral EDR)</span>
              <span>50% (Servers Only)</span>
              <span>100% (All Workstations & K8s)</span>
            </div>
          </div>

          {/* 4. Network Segmentation */}
          <div className="bg-slate-950/70 p-3.5 rounded-lg border border-slate-800/80">
            <div className="flex justify-between items-center text-xs mb-2">
              <span className="font-semibold text-slate-200">4. Network Segmentation & Isolation</span>
              <span className="font-mono text-cyan-300 text-[11px] capitalize">{scenarioParams.networkSegmentation}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "flat", label: "Flat Network" },
                { id: "dmz", label: "DMZ Layer" },
                { id: "microsegmentation", label: "Micro-segmented" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => updateScenarioParams({ networkSegmentation: opt.id as any })}
                  className={`py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    scenarioParams.networkSegmentation === opt.id
                      ? "bg-cyan-500 text-slate-950 font-bold"
                      : "bg-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Threat Vectors & Operational Delays */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-5">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            Threat Modifiers & Remediation Delays
          </h3>

          {/* 5. Remediation Delay Penalty */}
          <div className="bg-slate-950/70 p-3.5 rounded-lg border border-rose-500/20">
            <div className="flex justify-between items-center text-xs mb-2">
              <span className="font-semibold text-rose-300 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-rose-400" />
                Vulnerability Remediation Delay Penalty
              </span>
              <span className="font-mono font-bold text-rose-400 text-xs">
                +{scenarioParams.remediationDelayDays} Days
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[0, 30, 90, 180].map((days) => (
                <button
                  key={days}
                  onClick={() => updateScenarioParams({ remediationDelayDays: days })}
                  className={`py-1.5 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
                    scenarioParams.remediationDelayDays === days
                      ? "bg-rose-500 text-slate-950 font-bold"
                      : "bg-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {days === 0 ? "0d (SLA)" : `+${days}d`}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-rose-300/80 mt-2">
              Delaying critical patches expands vulnerability dwell time, escalating breach probability by up to 72%.
            </p>
          </div>

          {/* 6. Active Zero-Day Campaign Toggle */}
          <div className="bg-slate-950/70 p-3.5 rounded-lg border border-slate-800/80">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  Active Zero-Day Threat Campaign
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">Simulates sudden emergence of in-the-wild perimeter exploits</p>
              </div>
              <button
                onClick={() =>
                  updateScenarioParams({ activeZeroDayEmergence: !scenarioParams.activeZeroDayEmergence })
                }
                className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                  scenarioParams.activeZeroDayEmergence ? "bg-rose-500" : "bg-slate-800"
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                    scenarioParams.activeZeroDayEmergence ? "right-1" : "left-1"
                  }`}
                ></div>
              </button>
            </div>
          </div>

          {/* 7. Backup Immutability */}
          <div className="bg-slate-950/70 p-3.5 rounded-lg border border-slate-800/80">
            <div className="flex justify-between items-center text-xs mb-2">
              <span className="font-semibold text-slate-200">7. Disaster Recovery & Backup Architecture</span>
              <span className="font-mono text-cyan-300 text-[11px]">{scenarioParams.backupImmutability === "airgapped_immutable" ? "Immutable WORM" : "Standard"}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "traditional", label: "Traditional Online Backups" },
                { id: "airgapped_immutable", label: "Air-Gapped Immutable" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => updateScenarioParams({ backupImmutability: opt.id as any })}
                  className={`py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    scenarioParams.backupImmutability === opt.id
                      ? "bg-cyan-500 text-slate-950 font-bold"
                      : "bg-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Jump to Optimizer CTA */}
          <div className="pt-2">
            <button
              onClick={() => setActiveTab("investment-optimizer")}
              className="w-full bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 hover:border-cyan-500/40 p-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Map Scenarios into Security Budget Allocation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
