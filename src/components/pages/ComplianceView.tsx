import React, { useState } from "react";
import { useCyberRisk } from "../../context/CyberRiskContext";
import { ComplianceControl, ComplianceFramework, ComplianceStatus } from "../../types";
import { COMPLIANCE_FRAMEWORK_STATS, COMPLIANCE_CONTROLS_DATA } from "../../data/complianceData";
import { formatINR, getSeverityBadgeClass } from "../../utils/formatters";
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Filter,
  ArrowUpRight,
  Sparkles,
  Layers,
  FileCheck2,
  ExternalLink,
  ChevronRight,
  TrendingDown,
  Info,
  Sliders,
  Check,
  Link2,
} from "lucide-react";

export const ComplianceView: React.FC = () => {
  const { setActiveTab, currentRiskScore, currentFinancialExposureINR, addAuditBlock } = useCyberRisk();

  const [selectedFramework, setSelectedFramework] = useState<"All" | ComplianceFramework>("All");
  const [selectedStatus, setSelectedStatus] = useState<"All" | ComplianceStatus>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeControlModal, setActiveControlModal] = useState<ComplianceControl | null>(null);
  const [auditStamping, setAuditStamping] = useState(false);
  const [auditStampedToast, setAuditStampedToast] = useState<string | null>(null);

  const handleStampComplianceProof = () => {
    setAuditStamping(true);
    setTimeout(() => {
      addAuditBlock(
        "Compliance Assessment Generated",
        `Multi-framework compliance assessment sealed. NIST CSF (79%), ISO 27001 (72%), CIS Controls (81%). Overall score: ${overallComplianceScore}%. Verified controls: ${implementedCount}/${COMPLIANCE_CONTROLS_DATA.length}.`,
        currentRiskScore,
        currentFinancialExposureINR,
        { overallComplianceScore, implementedCount, highPriorityGapsCount }
      );
      setAuditStamping(false);
      setAuditStampedToast("Compliance Assessment cryptographically sealed in Blockchain Audit Trail!");
      setTimeout(() => setAuditStampedToast(null), 4000);
    }, 500);
  };

  // Filter controls
  const filteredControls = COMPLIANCE_CONTROLS_DATA.filter((ctrl) => {
    const matchesFramework = selectedFramework === "All" || ctrl.framework === selectedFramework;
    const matchesStatus = selectedStatus === "All" || ctrl.status === selectedStatus;
    const matchesSearch =
      ctrl.controlName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ctrl.controlCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ctrl.frameworkCategory.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ctrl.affectedAssets.some((a) => a.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesFramework && matchesStatus && matchesSearch;
  });

  const implementedCount = COMPLIANCE_CONTROLS_DATA.filter((c) => c.status === "Implemented").length;
  const partialCount = COMPLIANCE_CONTROLS_DATA.filter((c) => c.status === "Partial").length;
  const missingCount = COMPLIANCE_CONTROLS_DATA.filter((c) => c.status === "Missing").length;
  const highPriorityGapsCount = COMPLIANCE_CONTROLS_DATA.filter(
    (c) => (c.status === "Missing" || c.status === "Partial") && (c.riskImpact === "Critical" || c.riskImpact === "High")
  ).length;

  const overallComplianceScore = Math.round(
    (COMPLIANCE_FRAMEWORK_STATS.nist.score +
      COMPLIANCE_FRAMEWORK_STATS.iso.score +
      COMPLIANCE_FRAMEWORK_STATS.cis.score) /
      3
  );

  const getStatusBadge = (status: ComplianceStatus) => {
    switch (status) {
      case "Implemented":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3" />
            Implemented
          </span>
        );
      case "Partial":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
            <Clock className="w-3 h-3" />
            Partial
          </span>
        );
      case "Missing":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
            <XCircle className="w-3 h-3" />
            Missing
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Notice */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3 px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs text-slate-400">
        <div className="flex items-start md:items-center gap-2.5">
          <FileCheck2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5 md:mt-0" />
          <span>
            <strong className="text-slate-200 font-semibold">Security Framework Mapping:</strong> Cross-walked compliance telemetry aligned with{" "}
            <span className="text-cyan-300 font-medium">NIST CSF 2.0, ISO/IEC 27001:2022, and CIS Controls v8</span>. Unmet controls correlate directly with active FAIR financial risk exposure.
          </span>
        </div>
        <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
          <button
            onClick={handleStampComplianceProof}
            disabled={auditStamping}
            className="flex items-center gap-1.5 bg-cyan-950/60 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-500/40 px-2.5 py-1 rounded text-[11px] font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            <Link2 className="w-3.5 h-3.5 text-cyan-400" />
            {auditStamping ? "Sealing Record..." : "Seal Proof to Blockchain"}
          </button>
          <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-1 rounded border border-slate-700 whitespace-nowrap">
            Audit Cycle: 2026 Q3 &bull; Continuous Sync
          </span>
        </div>
      </div>

      {/* Audit Stamped Toast Notification */}
      {auditStampedToast && (
        <div className="bg-emerald-950/90 border border-emerald-500/50 p-3 px-4 rounded-xl text-xs text-emerald-300 flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{auditStampedToast}</span>
          </div>
          <button
            onClick={() => setActiveTab("blockchain-audit")}
            className="text-[11px] underline font-semibold text-emerald-200 hover:text-white cursor-pointer ml-4 shrink-0"
          >
            View in Blockchain Audit Trail &rarr;
          </button>
        </div>
      )}

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Overall Compliance Score */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800/80 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Overall Compliance Score</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-cyan-300">{overallComplianceScore}%</span>
            <span className="text-xs text-emerald-400 font-medium flex items-center gap-0.5">
              +4.2% YoY
            </span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full"
              style={{ width: `${overallComplianceScore}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-400 mt-2 flex justify-between">
            <span>Benchmark: 75% target</span>
            <span className="text-slate-300 font-medium">Status: Passing</span>
          </div>
        </div>

        {/* Controls Implemented */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800/80 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Controls Implemented</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-emerald-400">{implementedCount}</span>
            <span className="text-xs text-slate-400">/ {COMPLIANCE_CONTROLS_DATA.length} core controls</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-3 flex items-center justify-between pt-2 border-t border-slate-800/60">
            <span>Verified Audited Defenses</span>
            <span className="text-emerald-400 font-mono font-medium">{Math.round((implementedCount / COMPLIANCE_CONTROLS_DATA.length) * 100)}%</span>
          </div>
        </div>

        {/* Controls Missing / Partial */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800/80 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Controls Missing / Partial</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-amber-400">{missingCount + partialCount}</span>
            <span className="text-xs text-slate-400">({missingCount} missing &bull; {partialCount} partial)</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-3 flex items-center justify-between pt-2 border-t border-slate-800/60">
            <span>Remediation Roadmap</span>
            <span className="text-amber-400 font-medium">In Action</span>
          </div>
        </div>

        {/* High Priority Gaps */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800/80 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">High Priority Gaps</span>
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-rose-400">{highPriorityGapsCount}</span>
            <span className="text-xs text-rose-300/80">Critical Impact</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-3 flex items-center justify-between pt-2 border-t border-slate-800/60">
            <span>Est. Financial Exposure</span>
            <span className="text-rose-400 font-mono font-bold">₹5.62 Cr</span>
          </div>
        </div>
      </div>

      {/* 3 Core Framework Coverage Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* 1. NIST CSF */}
        <div
          onClick={() => setSelectedFramework(selectedFramework === "NIST CSF" ? "All" : "NIST CSF")}
          className={`p-5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
            selectedFramework === "NIST CSF"
              ? "bg-slate-900 border-cyan-500 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500/50"
              : "bg-slate-900/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/90"
          }`}
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 font-bold">
                Framework Standard
              </span>
              <h3 className="text-base font-bold text-slate-100 mt-0.5">NIST CSF 2.0</h3>
              <p className="text-xs text-slate-400 mt-0.5">National Institute of Standards and Technology</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-extrabold font-mono text-cyan-300">
                {COMPLIANCE_FRAMEWORK_STATS.nist.score}%
              </span>
              <span className="block text-[10px] text-emerald-400 font-semibold">
                {COMPLIANCE_FRAMEWORK_STATS.nist.status}
              </span>
            </div>
          </div>

          <div className="w-full bg-slate-800 h-2 rounded-full mt-4 overflow-hidden">
            <div
              className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full"
              style={{ width: `${COMPLIANCE_FRAMEWORK_STATS.nist.score}%` }}
            />
          </div>

          {/* Category mini bars */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2">
            {COMPLIANCE_FRAMEWORK_STATS.nist.categories.map((cat, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <span className="text-slate-400">{cat.name}</span>
                <span className="font-mono text-slate-200 font-semibold">{cat.score}%</span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between text-[11px] text-cyan-300 pt-2 border-t border-slate-800/60 font-medium">
            <span>{selectedFramework === "NIST CSF" ? "Filtered View Active" : "Click to Filter Table"}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* 2. ISO/IEC 27001 */}
        <div
          onClick={() => setSelectedFramework(selectedFramework === "ISO/IEC 27001" ? "All" : "ISO/IEC 27001")}
          className={`p-5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
            selectedFramework === "ISO/IEC 27001"
              ? "bg-slate-900 border-cyan-500 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500/50"
              : "bg-slate-900/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/90"
          }`}
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-blue-400 font-bold">
                International Standard
              </span>
              <h3 className="text-base font-bold text-slate-100 mt-0.5">ISO/IEC 27001</h3>
              <p className="text-xs text-slate-400 mt-0.5">Information Security Management (ISMS 2022)</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-extrabold font-mono text-blue-300">
                {COMPLIANCE_FRAMEWORK_STATS.iso.score}%
              </span>
              <span className="block text-[10px] text-amber-400 font-semibold">
                {COMPLIANCE_FRAMEWORK_STATS.iso.status}
              </span>
            </div>
          </div>

          <div className="w-full bg-slate-800 h-2 rounded-full mt-4 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full"
              style={{ width: `${COMPLIANCE_FRAMEWORK_STATS.iso.score}%` }}
            />
          </div>

          {/* Category mini bars */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2">
            {COMPLIANCE_FRAMEWORK_STATS.iso.categories.map((cat, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <span className="text-slate-400">{cat.name}</span>
                <span className="font-mono text-slate-200 font-semibold">{cat.score}%</span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between text-[11px] text-blue-300 pt-2 border-t border-slate-800/60 font-medium">
            <span>{selectedFramework === "ISO/IEC 27001" ? "Filtered View Active" : "Click to Filter Table"}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* 3. CIS Controls */}
        <div
          onClick={() => setSelectedFramework(selectedFramework === "CIS Controls" ? "All" : "CIS Controls")}
          className={`p-5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
            selectedFramework === "CIS Controls"
              ? "bg-slate-900 border-cyan-500 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500/50"
              : "bg-slate-900/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/90"
          }`}
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold">
                Prescriptive Baseline
              </span>
              <h3 className="text-base font-bold text-slate-100 mt-0.5">CIS Controls v8</h3>
              <p className="text-xs text-slate-400 mt-0.5">Center for Internet Security Critical Controls</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-extrabold font-mono text-emerald-400">
                {COMPLIANCE_FRAMEWORK_STATS.cis.score}%
              </span>
              <span className="block text-[10px] text-emerald-400 font-semibold">
                {COMPLIANCE_FRAMEWORK_STATS.cis.status}
              </span>
            </div>
          </div>

          <div className="w-full bg-slate-800 h-2 rounded-full mt-4 overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full"
              style={{ width: `${COMPLIANCE_FRAMEWORK_STATS.cis.score}%` }}
            />
          </div>

          {/* Category mini bars */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2">
            {COMPLIANCE_FRAMEWORK_STATS.cis.categories.map((cat, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <span className="text-slate-400">{cat.name}</span>
                <span className="font-mono text-slate-200 font-semibold">{cat.score}%</span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between text-[11px] text-emerald-400 pt-2 border-t border-slate-800/60 font-medium">
            <span>{selectedFramework === "CIS Controls" ? "Filtered View Active" : "Click to Filter Table"}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* Framework Mapping & Control Inventory Table */}
      <div className="bg-slate-900/80 rounded-xl border border-slate-800/80 shadow-lg overflow-hidden">
        {/* Table Filter Controls */}
        <div className="p-4 border-b border-slate-800/80 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Cybersecurity Framework Control Mapping</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Showing {filteredControls.length} of {COMPLIANCE_CONTROLS_DATA.length} mapped controls &bull; Click row to inspect gap analysis
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-60">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search controls, codes, assets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            {/* Framework Filter */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
              {(["All", "NIST CSF", "ISO/IEC 27001", "CIS Controls"] as const).map((fw) => (
                <button
                  key={fw}
                  onClick={() => setSelectedFramework(fw)}
                  className={`text-xs px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                    selectedFramework === fw
                      ? "bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {fw}
                </button>
              ))}
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
              {(["All", "Implemented", "Partial", "Missing"] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setSelectedStatus(st)}
                  className={`text-xs px-2 py-1 rounded-md transition-all cursor-pointer ${
                    selectedStatus === st
                      ? "bg-slate-800 text-slate-200 font-semibold"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950/70 border-b border-slate-800/80 text-slate-400 font-mono text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4 font-semibold">Security Control</th>
                <th className="py-3 px-3 font-semibold">Framework & Reference</th>
                <th className="py-3 px-3 font-semibold">Domain Category</th>
                <th className="py-3 px-3 font-semibold text-center">Status</th>
                <th className="py-3 px-3 font-semibold text-center">Risk Impact</th>
                <th className="py-3 px-4 font-semibold text-right">Estimated Reduction</th>
                <th className="py-3 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredControls.map((ctrl) => (
                <tr
                  key={ctrl.id}
                  onClick={() => setActiveControlModal(ctrl)}
                  className="hover:bg-slate-850/60 transition-colors cursor-pointer group"
                >
                  {/* Security Control */}
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-200 group-hover:text-cyan-300 transition-colors">
                      {ctrl.controlName}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate max-w-xs mt-0.5">
                      {ctrl.description}
                    </div>
                  </td>

                  {/* Framework & Ref */}
                  <td className="py-3.5 px-3">
                    <div className="font-medium text-slate-300">{ctrl.framework}</div>
                    <span className="font-mono text-[10px] text-cyan-400/90 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                      {ctrl.controlCode}
                    </span>
                  </td>

                  {/* Domain Category */}
                  <td className="py-3.5 px-3 text-slate-300">
                    {ctrl.frameworkCategory}
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-3 text-center">
                    {getStatusBadge(ctrl.status)}
                  </td>

                  {/* Risk Impact */}
                  <td className="py-3.5 px-3 text-center">
                    <span className={getSeverityBadgeClass(ctrl.riskImpact)}>
                      {ctrl.riskImpact}
                    </span>
                  </td>

                  {/* Estimated Risk Reduction */}
                  <td className="py-3.5 px-4 text-right font-mono text-emerald-400 font-semibold">
                    {ctrl.estimatedRiskReduction}
                  </td>

                  {/* Action */}
                  <td className="py-3.5 px-3 text-center">
                    <span className="text-[11px] text-slate-400 group-hover:text-cyan-300 font-medium inline-flex items-center gap-0.5">
                      Details <ChevronRight className="w-3 h-3" />
                    </span>
                  </td>
                </tr>
              ))}

              {filteredControls.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                    No security controls matched the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info */}
        <div className="p-3 bg-slate-950/60 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-2">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>Remediating all missing controls projects an estimated <strong>₹4.92 Cr</strong> Expected Annual Loss reduction.</span>
          </div>

          <button
            onClick={() => setActiveTab("investment-optimizer")}
            className="text-cyan-300 hover:text-cyan-200 font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Optimize Investment Allocation</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Control Detail & Gap Analysis Modal */}
      {activeControlModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-semibold">
                    {activeControlModal.framework}
                  </span>
                  <span className="font-mono text-xs text-slate-400">{activeControlModal.controlCode}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-100">{activeControlModal.controlName}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{activeControlModal.frameworkCategory}</p>
              </div>

              <button
                onClick={() => setActiveControlModal(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Current Status</div>
                <div className="mt-1">{getStatusBadge(activeControlModal.status)}</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Risk Impact Tier</div>
                <div className="mt-1">
                  <span className={getSeverityBadgeClass(activeControlModal.riskImpact)}>
                    {activeControlModal.riskImpact}
                  </span>
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Est. Loss Reduction</div>
                <div className="text-sm font-bold font-mono text-emerald-400 mt-1">
                  {activeControlModal.estimatedRiskReduction}
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-1.5">
                Control Scope & Requirement
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                {activeControlModal.description}
              </p>
            </div>

            {/* Affected Assets */}
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-1.5">
                Protected Enterprise Assets
              </h4>
              <div className="flex flex-wrap gap-2">
                {activeControlModal.affectedAssets.map((asset, idx) => (
                  <span
                    key={idx}
                    className="text-xs bg-slate-950 text-slate-300 px-3 py-1 rounded-lg border border-slate-800 font-mono"
                  >
                    {asset}
                  </span>
                ))}
              </div>
            </div>

            {/* Recommended Strategy */}
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-1.5">
                Audit Remediation Roadmap
              </h4>
              <div className="bg-cyan-950/20 border border-cyan-500/20 p-3 rounded-xl text-xs text-cyan-200 leading-relaxed">
                <p>{activeControlModal.mitigationStrategy}</p>
                <div className="mt-2 text-[11px] text-cyan-400 font-mono flex items-center gap-1">
                  <span>Target SLA: {activeControlModal.targetCompletion}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <button
                onClick={() => {
                  setActiveControlModal(null);
                  setActiveTab("ai-assistant");
                }}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ask AI Advisor about {activeControlModal.controlName}</span>
              </button>

              <button
                onClick={() => setActiveControlModal(null)}
                className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all shadow-md shadow-cyan-600/20 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
