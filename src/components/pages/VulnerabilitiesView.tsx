import React, { useState } from "react";
import { useCyberRisk } from "../../context/CyberRiskContext";
import { Vulnerability } from "../../types";
import { formatINR, getSeverityBadgeClass } from "../../utils/formatters";
import {
  ShieldAlert,
  Search,
  Filter,
  Flame,
  CheckCircle2,
  ExternalLink,
  Clock,
  Wrench,
  AlertTriangle,
  Server,
  Zap,
} from "lucide-react";

export const VulnerabilitiesView: React.FC = () => {
  const { vulnerabilities, patchVulnerability, setActiveTab } = useCyberRisk();
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [exploitFilter, setExploitFilter] = useState<string>("all");

  const filteredVulns = vulnerabilities.filter((v) => {
    const matchesSearch =
      v.cve.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.affectedAssetName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeverity =
      severityFilter === "all" || v.severity.toLowerCase() === severityFilter.toLowerCase();
    const matchesExploit =
      exploitFilter === "all" ||
      (exploitFilter === "weaponized" && (v.exploitAvailability.includes("Wild") || v.exploitAvailability.includes("0-Day")));

    return matchesSearch && matchesSeverity && matchesExploit;
  });

  const criticalCount = vulnerabilities.filter((v) => v.severity === "Critical").length;
  const weaponizedCount = vulnerabilities.filter(
    (v) => v.exploitAvailability.includes("Wild") || v.exploitAvailability.includes("0-Day")
  ).length;
  const totalFinancialImpact = vulnerabilities.reduce((sum, v) => sum + v.estimatedFinancialImpactINR, 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Threat Intelligence KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Critical Severity CVEs</span>
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400 mt-1">{criticalCount} Active</div>
          <div className="text-xs text-slate-400 mt-1">CVSS scores ≥ 9.0 (RCE & Auth Bypass)</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Weaponized Exploits</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400 mt-1">{weaponizedCount} In The Wild</div>
          <div className="text-xs text-slate-400 mt-1">Actively leveraged by ransomware syndicates</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Cumulative Impact (SLE)</div>
          <div className="text-2xl font-bold font-mono text-slate-100 mt-1">{formatINR(totalFinancialImpact)}</div>
          <div className="text-xs text-slate-400 mt-1">Single Loss Expectancy across all findings</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search CVE ID, title, affected asset..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-xs text-slate-400">Severity:</span>
          {["all", "critical", "high", "medium"].map((sev) => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`px-2.5 py-1 rounded-md text-xs capitalize transition-all cursor-pointer ${
                severityFilter === sev
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold"
                  : "bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-700/50"
              }`}
            >
              {sev}
            </button>
          ))}

          <button
            onClick={() => setExploitFilter((prev) => (prev === "weaponized" ? "all" : "weaponized"))}
            className={`px-2.5 py-1 rounded-md text-xs transition-all flex items-center gap-1 cursor-pointer ${
              exploitFilter === "weaponized"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold"
                : "bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-700/50"
            }`}
          >
            <Flame className="w-3 h-3 text-amber-400" />
            Weaponized Only
          </button>
        </div>
      </div>

      {/* Vulnerabilities Table / Cards List */}
      <div className="space-y-4">
        {filteredVulns.map((vuln) => {
          const isPatched = vuln.patchStatus === "Patched";

          return (
            <div
              key={vuln.id}
              className={`bg-slate-900/80 border rounded-xl p-5 transition-all relative overflow-hidden ${
                isPatched
                  ? "border-slate-800 opacity-60 bg-slate-950/40"
                  : vuln.severity === "Critical"
                  ? "border-slate-800 hover:border-rose-500/40"
                  : "border-slate-800 hover:border-cyan-500/40"
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                {/* Left Col: CVE & Details */}
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-cyan-300 px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/30">
                      {vuln.cve}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${getSeverityBadgeClass(vuln.severity)}`}>
                      CVSS {vuln.cvssScore} &bull; {vuln.severity}
                    </span>
                    <span
                      className={`text-[10px] font-medium px-2 py-0.5 rounded font-mono flex items-center gap-1 ${
                        vuln.exploitAvailability.includes("Wild") || vuln.exploitAvailability.includes("0-Day")
                          ? "bg-rose-500/15 text-rose-300 border border-rose-500/30 font-bold"
                          : "bg-slate-800 text-slate-300 border border-slate-700"
                      }`}
                    >
                      <Flame className="w-2.5 h-2.5" />
                      {vuln.exploitAvailability}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Published: {vuln.publishedDate}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-100">
                    {vuln.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                    <span className="flex items-center gap-1 text-slate-300">
                      <Server className="w-3.5 h-3.5 text-cyan-400" />
                      Affected Asset: <strong className="text-slate-200">{vuln.affectedAssetName}</strong>
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      Vector: <span className="text-slate-300">{vuln.attackVector}</span>
                    </span>
                    <span className="flex items-center gap-1 font-mono text-amber-400">
                      <Clock className="w-3 h-3" /> SLA: {vuln.remediationSLA}
                    </span>
                  </div>

                  {/* Remediation guidance */}
                  <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800/80 text-xs flex items-start gap-2 mt-2">
                    <Wrench className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-slate-300">Remediation Action: </span>
                      <span className="text-slate-400">{vuln.remediationAction}</span>
                    </div>
                  </div>
                </div>

                {/* Right Col: Financial Impact & Action */}
                <div className="lg:w-64 bg-slate-950/80 p-4 rounded-xl border border-slate-800 flex flex-col justify-between shrink-0">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Est. Financial Impact (SLE)</span>
                    <div className="text-xl font-bold font-mono text-rose-400 mt-0.5">
                      {formatINR(vuln.estimatedFinancialImpactINR)}
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">Single loss magnitude if exploited</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/80">
                    {isPatched ? (
                      <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-400 font-semibold py-1.5 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                        <CheckCircle2 className="w-4 h-4" /> Patched & Remediated
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={() => patchVulnerability(vuln.id)}
                          className="w-full bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-200 border border-slate-700 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1"
                        >
                          <Zap className="w-3 h-3 text-cyan-400" /> Apply Patch
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
