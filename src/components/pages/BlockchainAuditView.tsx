import React, { useState, useMemo } from "react";
import { useCyberRisk } from "../../context/CyberRiskContext";
import { BlockchainBlock, BlockchainEventType } from "../../types";
import { formatINR } from "../../utils/formatters";
import { formatHashDisplay, ChainVerificationResult } from "../../utils/blockchain";
import {
  Link2,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Search,
  Filter,
  Download,
  Copy,
  Check,
  RefreshCw,
  Layers,
  Lock,
  FileText,
  Activity,
  Zap,
  Sliders,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  FileCode,
  ArrowRight,
  Database,
  PlusCircle,
  Clock,
  Sparkles,
  Info,
} from "lucide-react";

export const BlockchainAuditView: React.FC = () => {
  const {
    auditChain,
    addAuditBlock,
    verifyChain,
    tamperBlock,
    restoreChain,
    currentRiskScore,
    currentFinancialExposureINR,
    setActiveTab,
  } = useCyberRisk();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEventType, setSelectedEventType] = useState<string>("All");
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [verificationResult, setVerificationResult] = useState<ChainVerificationResult | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [expandedBlockIndex, setExpandedBlockIndex] = useState<number | null>(null);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customNote, setCustomNote] = useState("");
  const [customEventType, setCustomEventType] = useState<BlockchainEventType>("Security Control Enabled");

  // Run integrity verification on load or when triggered
  const activeVerification = useMemo(() => {
    return verifyChain();
  }, [auditChain, verifyChain]);

  const handleManualVerify = () => {
    setIsVerifying(true);
    setTimeout(() => {
      const result = verifyChain();
      setVerificationResult(result);
      setIsVerifying(false);
    }, 450);
  };

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleExportLedger = () => {
    const jsonStr = JSON.stringify(auditChain, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `CyberRisk_AI_Blockchain_Audit_Ledger_${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAddCustomBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customNote.trim()) return;

    addAuditBlock(customEventType, customNote.trim());
    setCustomNote("");
    setShowCustomModal(false);
  };

  // Filtered blocks (reverse chronological: latest on top)
  const filteredBlocks = useMemo(() => {
    const reversed = [...auditChain].reverse();
    return reversed.filter((block) => {
      const matchesType =
        selectedEventType === "All" || block.eventType === selectedEventType;
      const matchesSearch =
        block.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        block.eventType.toLowerCase().includes(searchQuery.toLowerCase()) ||
        block.hash.toLowerCase().includes(searchQuery.toLowerCase()) ||
        block.blockNumber.toString().includes(searchQuery);

      return matchesType && matchesSearch;
    });
  }, [auditChain, selectedEventType, searchQuery]);

  const lastBlock = auditChain[auditChain.length - 1];

  const getEventBadgeClass = (eventType: BlockchainEventType) => {
    switch (eventType) {
      case "Genesis Block":
        return "bg-purple-500/20 text-purple-300 border-purple-500/40";
      case "Investment Optimization Applied":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
      case "Security Control Enabled":
      case "Security Control Disabled":
        return "bg-cyan-500/20 text-cyan-300 border-cyan-500/40";
      case "Compliance Assessment Generated":
        return "bg-blue-500/20 text-blue-300 border-blue-500/40";
      case "Executive Report Generated":
        return "bg-amber-500/20 text-amber-300 border-amber-500/40";
      case "Vulnerability Remediated":
        return "bg-teal-500/20 text-teal-300 border-teal-500/40";
      default:
        return "bg-slate-700/50 text-slate-300 border-slate-600";
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Architectural Integration Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900/95 to-slate-950 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center gap-1">
                <Link2 className="w-3.5 h-3.5 text-cyan-400" /> Tamper-Evident Security Ledger
              </span>
              <span className="text-xs text-slate-400">Cryptographic Governance & Compliance Trail</span>
            </div>
            <h2 className="text-xl font-bold text-slate-100">
              CyberRisk AI Blockchain Audit Trail
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Provides an immutable, cryptographically chained audit log of cybersecurity risk quantification, investment optimizations, security control changes, and framework compliance proofs.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => setShowCustomModal(true)}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5 text-cyan-400" />
              Sign Audit Record
            </button>

            <button
              onClick={handleExportLedger}
              className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-md shadow-cyan-600/20 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Ledger JSON
            </button>
          </div>
        </div>

        {/* Conceptual Pipeline Visualization */}
        <div className="mt-6 pt-5 border-t border-slate-800/80">
          <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            <span>End-to-End Governance Architecture:</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-center text-xs">
            {[
              { step: "1. Assets & Vulns", desc: "Telemetry Feed" },
              { step: "2. FAIR Analysis", desc: "Loss Estimation" },
              { step: "3. AI Optimization", desc: "Budget Solver" },
              { step: "4. CISO Decision", desc: "Control Applied" },
              { step: "5. Block Seal", desc: "SHA-256 Chained" },
              { step: "6. Immutable Trail", desc: "Audit Verified" },
            ].map((node, i) => (
              <div
                key={i}
                className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800/80 flex flex-col justify-center items-center"
              >
                <span className="font-semibold text-slate-200 text-[11px]">{node.step}</span>
                <span className="text-[10px] text-cyan-400 font-mono mt-0.5">{node.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Blockchain Ledger Status */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800/80 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Ledger Status</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Activity className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xl font-bold font-mono text-emerald-400">Active & Live</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2 flex justify-between">
            <span>Protocol</span>
            <span className="text-slate-300 font-mono">SHA-256 Chained</span>
          </div>
        </div>

        {/* 2. Total Blocks Recorded */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800/80 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Total Blocks Sealed</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
              <Layers className="w-4 h-4 text-cyan-400" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-cyan-300">
              {auditChain.length} Blocks
            </span>
            <span className="text-xs text-slate-400 font-mono">Height: #{auditChain.length - 1}</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2 flex justify-between">
            <span>Genesis Anchor</span>
            <span className="text-purple-300 font-mono font-medium">Block #000</span>
          </div>
        </div>

        {/* 3. Chain Integrity */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800/80 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Cryptographic Integrity</span>
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                activeVerification.isValid
                  ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                  : "bg-rose-500/10 border border-rose-500/20 text-rose-400"
              }`}
            >
              {activeVerification.isValid ? (
                <ShieldCheck className="w-4 h-4" />
              ) : (
                <ShieldAlert className="w-4 h-4" />
              )}
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-xl font-bold font-mono ${
                activeVerification.isValid ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {activeVerification.isValid ? "100% Verified" : "Tampering Detected"}
            </span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2 flex justify-between">
            <span>Audit Proof</span>
            <span className="text-emerald-300 font-medium">Zero Collision</span>
          </div>
        </div>

        {/* 4. Latest Block Hash */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800/80 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Latest Head Hash</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <Lock className="w-4 h-4 text-indigo-400" />
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-slate-200 truncate max-w-[140px]">
              {lastBlock ? formatHashDisplay(lastBlock.hash) : "0x0000"}
            </span>
            {lastBlock && (
              <button
                onClick={() => handleCopyHash(lastBlock.hash)}
                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer text-xs"
                title="Copy full hash"
              >
                {copiedHash === lastBlock.hash ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
          <div className="text-[11px] text-slate-400 mt-2 flex justify-between">
            <span>Timestamp</span>
            <span className="text-slate-300 font-mono text-[10px]">
              {lastBlock ? lastBlock.formattedTime : "-"}
            </span>
          </div>
        </div>
      </div>

      {/* Chain Integrity Verification Bar & Live Demo Testing Tool */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 sm:p-5 shadow-lg space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`p-2 rounded-xl mt-0.5 ${
                activeVerification.isValid
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                  : "bg-rose-500/10 text-rose-400 border border-rose-500/30"
              }`}
            >
              {activeVerification.isValid ? (
                <ShieldCheck className="w-5 h-5" />
              ) : (
                <AlertTriangle className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <span>Cryptographic Chain Integrity Monitor</span>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                    activeVerification.isValid
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                      : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                  }`}
                >
                  {activeVerification.isValid ? "CHAIN SECURE" : "INTEGRITY COMPROMISED"}
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                {activeVerification.message}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 w-full md:w-auto">
            <button
              onClick={handleManualVerify}
              disabled={isVerifying}
              className="flex-1 md:flex-none flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isVerifying ? "animate-spin text-cyan-400" : ""}`} />
              {isVerifying ? "Verifying Hashes..." : "Verify Chain Integrity"}
            </button>

            {/* Test Tamper Simulation */}
            {activeVerification.isValid ? (
              <button
                onClick={() =>
                  tamperBlock(
                    Math.min(2, auditChain.length - 1),
                    "Unauthorized modification: Altered risk calculation payload to simulate data corruption."
                  )
                }
                className="flex-1 md:flex-none flex items-center justify-center gap-1.5 bg-amber-950/40 hover:bg-amber-900/60 text-amber-300 border border-amber-500/40 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                title="Test how the blockchain engine catches unauthorized modifications"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                Simulate Tamper Attack
              </button>
            ) : (
              <button
                onClick={restoreChain}
                className="flex-1 md:flex-none flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Restore Valid Chain
              </button>
            )}
          </div>
        </div>

        {/* Verification Success Toast Notice */}
        {verificationResult && (
          <div
            className={`p-3 rounded-lg border text-xs flex items-center justify-between ${
              verificationResult.isValid
                ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-300"
                : "bg-rose-950/40 border-rose-500/40 text-rose-300"
            }`}
          >
            <div className="flex items-center gap-2">
              {verificationResult.isValid ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>
                <strong>Verification Completed:</strong> {verificationResult.message} (
                {verificationResult.totalBlocksVerified} blocks inspected)
              </span>
            </div>
            <button
              onClick={() => setVerificationResult(null)}
              className="text-slate-400 hover:text-slate-200 text-xs ml-2 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/80 rounded-xl border border-slate-800 p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>Immutable Blockchain Ledger</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Showing {filteredBlocks.length} of {auditChain.length} verified records in reverse chronological order
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search block, hash, event..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {/* Event Filter */}
          <div className="relative">
            <select
              value={selectedEventType}
              onChange={(e) => setSelectedEventType(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="All">All Event Types</option>
              <option value="Investment Optimization Applied">Investment Optimizations</option>
              <option value="Security Control Enabled">Security Controls</option>
              <option value="MFA Coverage Changed">MFA Policies</option>
              <option value="Patch Coverage Changed">Patching SLAs</option>
              <option value="Scenario Simulation Applied">Scenario Simulations</option>
              <option value="Compliance Assessment Generated">Compliance Audits</option>
              <option value="Executive Report Generated">Executive Reports</option>
              <option value="Vulnerability Remediated">Vulnerability Remediations</option>
              <option value="Genesis Block">Genesis Block</option>
            </select>
          </div>
        </div>
      </div>

      {/* Blockchain Timeline Cards */}
      <div className="space-y-4 relative before:absolute before:inset-0 before:left-5 sm:before:left-6 before:w-0.5 before:bg-gradient-to-b before:from-cyan-500/40 before:via-slate-800 before:to-transparent">
        {filteredBlocks.map((block) => {
          const isGenesis = block.blockNumber === 0;
          const isExpanded = expandedBlockIndex === block.blockNumber;
          const isTampered = block.verificationStatus === "Tampered";

          return (
            <div
              key={block.blockNumber}
              className={`relative pl-12 sm:pl-14 transition-all duration-200 ${
                isTampered ? "ring-2 ring-rose-500 rounded-2xl" : ""
              }`}
            >
              {/* Timeline Node Icon */}
              <div
                className={`absolute left-2.5 sm:left-3.5 top-5 -translate-x-1/2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold shadow-lg ${
                  isTampered
                    ? "bg-rose-500 text-white ring-4 ring-rose-950"
                    : isGenesis
                    ? "bg-purple-500 text-white ring-4 ring-purple-950"
                    : "bg-cyan-500 text-slate-950 ring-4 ring-slate-900"
                }`}
              >
                {block.blockNumber}
              </div>

              {/* Block Card */}
              <div
                className={`rounded-2xl border transition-all p-5 shadow-lg ${
                  isTampered
                    ? "bg-rose-950/20 border-rose-500/50"
                    : isGenesis
                    ? "bg-slate-900/90 border-purple-500/40 shadow-purple-500/5"
                    : "bg-slate-900/80 border-slate-800 hover:border-slate-700"
                }`}
              >
                {/* Block Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-mono font-bold text-slate-100 text-sm flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-cyan-400" />
                      Block #{block.blockNumber.toString().padStart(3, "0")}
                    </span>

                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getEventBadgeClass(
                        block.eventType
                      )}`}
                    >
                      {block.eventType}
                    </span>

                    <span
                      className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded flex items-center gap-1 ${
                        isTampered
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                          : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      }`}
                    >
                      {isTampered ? (
                        <>
                          <AlertTriangle className="w-3 h-3 text-rose-400" /> Tampered
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Verified Block
                        </>
                      )}
                    </span>
                  </div>

                  <div className="text-xs text-slate-400 font-mono flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-slate-500" />
                    <span>{block.formattedTime}</span>
                  </div>
                </div>

                {/* Block Body */}
                <div className="mt-3.5 space-y-3">
                  <p className="text-xs text-slate-200 leading-relaxed font-normal">
                    {block.description}
                  </p>

                  {/* Telemetry Snapshot at time of sealing */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-medium">Enterprise Risk Score:</span>
                      <span className="font-mono font-bold text-cyan-300">
                        {block.riskScore} / 100
                      </span>
                    </div>

                    <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-medium">Est. Financial Exposure:</span>
                      <span className="font-mono font-bold text-rose-400">
                        {formatINR(block.financialExposureINR)}
                      </span>
                    </div>
                  </div>

                  {/* Cryptographic Hashes Section */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/90 font-mono text-[11px] space-y-1.5">
                    <div className="flex items-center justify-between text-slate-400">
                      <span className="text-slate-500">Previous Hash:</span>
                      <span className="text-slate-300 truncate max-w-[200px] sm:max-w-none">
                        {block.previousHash}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800/60">
                      <span className="text-cyan-400 font-semibold">Block Hash:</span>
                      <div className="flex items-center gap-2">
                        <span className="text-cyan-300 font-bold truncate max-w-[200px] sm:max-w-none">
                          {block.hash}
                        </span>
                        <button
                          onClick={() => handleCopyHash(block.hash)}
                          className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                          title="Copy block hash"
                        >
                          {copiedHash === block.hash ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Expand Raw JSON Payload Toggle */}
                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() =>
                        setExpandedBlockIndex(isExpanded ? null : block.blockNumber)
                      }
                      className="text-[11px] text-slate-400 hover:text-cyan-300 transition-colors font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <FileCode className="w-3 h-3" />
                      <span>{isExpanded ? "Hide Raw Payload" : "Inspect Raw Block Payload"}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3 h-3" />
                      ) : (
                        <ChevronDown className="w-3 h-3" />
                      )}
                    </button>

                    <div className="text-[10px] text-slate-400 font-mono">
                      {isGenesis ? "Root Anchor" : `Linked to Block #${block.blockNumber - 1}`}
                    </div>
                  </div>

                  {/* Expanded Raw Payload Inspector */}
                  {isExpanded && (
                    <div className="mt-2 bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] font-mono text-emerald-400 overflow-x-auto">
                      <pre>{JSON.stringify(block, null, 2)}</pre>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {filteredBlocks.length === 0 && (
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-8 text-center text-xs text-slate-400">
            No blockchain audit records matched your filter criteria.
          </div>
        )}
      </div>

      {/* Custom Audit Record Signature Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-cyan-400" />
                  <span>Sign New Blockchain Audit Record</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Append a cryptographically sealed governance record into the immutable ledger
                </p>
              </div>
              <button
                onClick={() => setShowCustomModal(false)}
                className="p-1 rounded bg-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCustomBlock} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Governance Event Type
                </label>
                <select
                  value={customEventType}
                  onChange={(e) => setCustomEventType(e.target.value as BlockchainEventType)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="Security Control Enabled">Security Control Enabled</option>
                  <option value="Security Control Disabled">Security Control Disabled</option>
                  <option value="Investment Optimization Applied">Investment Optimization Applied</option>
                  <option value="Compliance Assessment Generated">Compliance Assessment Generated</option>
                  <option value="Executive Report Generated">Executive Report Generated</option>
                  <option value="Vulnerability Remediated">Vulnerability Remediated</option>
                  <option value="Scenario Simulation Applied">Scenario Simulation Applied</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Audit Entry & Governance Decision Description
                </label>
                <textarea
                  rows={3}
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="e.g. CISO authorized emergency patch rollout for bastion host cluster under RFC-8941."
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 text-[11px] text-slate-400 space-y-1">
                <div className="flex justify-between">
                  <span>Current Enterprise Risk Score:</span>
                  <span className="font-mono text-cyan-300 font-bold">{currentRiskScore}/100</span>
                </div>
                <div className="flex justify-between">
                  <span>Current Financial Exposure:</span>
                  <span className="font-mono text-rose-400 font-bold">
                    {formatINR(currentFinancialExposureINR)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Target Block Number:</span>
                  <span className="font-mono text-slate-300 font-bold">
                    #{auditChain.length.toString().padStart(3, "0")}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-md shadow-cyan-600/20 cursor-pointer"
                >
                  Cryptographically Seal Block
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
