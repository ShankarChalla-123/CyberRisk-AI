import React, { useState } from "react";
import { useCyberRisk } from "../../context/CyberRiskContext";
import { Asset } from "../../types";
import { formatINR, getSeverityBadgeClass } from "../../utils/formatters";
import {
  Server,
  Database,
  Key,
  Globe,
  Layers,
  Laptop,
  Search,
  Filter,
  ShieldAlert,
  ArrowUpRight,
  X,
  CheckCircle2,
  DollarSign,
  AlertOctagon,
  FileCheck,
} from "lucide-react";

export const AssetsView: React.FC = () => {
  const { assets, setActiveTab } = useCyberRisk();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCriticality, setSelectedCriticality] = useState<string>("all");
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);

  const getAssetIcon = (name: string) => {
    if (name.includes("Database")) return Database;
    if (name.includes("Payment")) return DollarSign;
    if (name.includes("IAM")) return Key;
    if (name.includes("Gateway")) return Globe;
    if (name.includes("Kubernetes")) return Layers;
    return Laptop;
  };

  const filteredAssets = assets.filter((asset) => {
    const matchesSearch =
      asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.host.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.type.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCriticality =
      selectedCriticality === "all" || asset.criticality.toLowerCase() === selectedCriticality.toLowerCase();
    return matchesSearch && matchesCriticality;
  });

  const totalValuation = assets.reduce((sum, a) => sum + a.businessValueINR, 0);
  const totalExposure = assets.reduce((sum, a) => sum + a.financialExposureINR, 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Asset Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Asset Valuation</div>
          <div className="text-2xl font-bold font-mono text-slate-100 mt-1">{formatINR(totalValuation)}</div>
          <div className="text-xs text-slate-400 mt-1">6 Monitored Enterprise Systems</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Aggregated Est. Exposure</div>
          <div className="text-2xl font-bold font-mono text-rose-400 mt-1">{formatINR(totalExposure)}</div>
          <div className="text-xs text-slate-400 mt-1">Sum of individual system loss expectancies</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Criticality Tier 1 Assets</div>
          <div className="text-2xl font-bold font-mono text-amber-400 mt-1">3 Systems</div>
          <div className="text-xs text-slate-400 mt-1">Payment Server, DB, IAM Infrastructure</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search assets, hostnames, tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-xs text-slate-400">Criticality:</span>
          {["all", "critical", "high", "medium"].map((tier) => (
            <button
              key={tier}
              onClick={() => setSelectedCriticality(tier)}
              className={`px-2.5 py-1 rounded-md text-xs capitalize transition-all cursor-pointer ${
                selectedCriticality === tier
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold"
                  : "bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-700/50"
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>

      {/* Asset Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAssets.map((asset) => {
          const Icon = getAssetIcon(asset.name);
          const exposureRatio = (asset.financialExposureINR / asset.businessValueINR) * 100;

          return (
            <div
              key={asset.id}
              onClick={() => setSelectedAsset(asset)}
              className="bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 rounded-xl p-5 transition-all flex flex-col justify-between group cursor-pointer relative overflow-hidden"
            >
              {/* Asset Header */}
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-center group-hover:bg-cyan-500/10 group-hover:border-cyan-500/30 transition-all">
                      <Icon className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                        {asset.name}
                      </h3>
                      <p className="text-[11px] text-slate-400 font-mono">{asset.host}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase font-mono ${getSeverityBadgeClass(asset.criticality)}`}>
                    {asset.criticality}
                  </span>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 mb-4">
                  {asset.description}
                </p>

                {/* Metrics Table inside Card */}
                <div className="grid grid-cols-2 gap-2 bg-slate-950/70 p-3 rounded-lg border border-slate-800/80 mb-3 text-left">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Business Value</span>
                    <div className="text-xs font-bold font-mono text-slate-200">
                      {formatINR(asset.businessValueINR)}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Est. Financial Exposure</span>
                    <div className="text-xs font-bold font-mono text-rose-400">
                      {formatINR(asset.financialExposureINR)}
                    </div>
                  </div>

                  <div className="mt-1">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Risk Level</span>
                    <div>
                      <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${getSeverityBadgeClass(asset.riskLevel)}`}>
                        {asset.riskLevel}
                      </span>
                    </div>
                  </div>

                  <div className="mt-1">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Exposure Ratio</span>
                    <div className="text-xs font-mono font-semibold text-amber-400">
                      {exposureRatio.toFixed(1)}% of value
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <span className="text-[11px] font-mono text-slate-400">
                  {asset.associatedCVEs.length} CVEs mapped
                </span>
                <span className="text-cyan-400 group-hover:text-cyan-300 flex items-center gap-1 font-medium text-xs">
                  Inspect Asset <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Asset Deep-Dive Modal Drawer */}
      {selectedAsset && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedAsset(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 flex items-center justify-center cursor-pointer transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Modal Header */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
                <Server className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-100">{selectedAsset.name}</h2>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${getSeverityBadgeClass(selectedAsset.criticality)}`}>
                    {selectedAsset.criticality}
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-mono">{selectedAsset.host} &bull; {selectedAsset.type}</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 mb-5 leading-relaxed bg-slate-950/60 p-3 rounded-lg border border-slate-800">
              {selectedAsset.description}
            </p>

            {/* Financial & Quantified Parameters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Business Valuation</div>
                <div className="text-sm font-bold font-mono text-slate-100 mt-1">{formatINR(selectedAsset.businessValueINR)}</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Est. Annual Loss (EAL)</div>
                <div className="text-sm font-bold font-mono text-rose-400 mt-1">{formatINR(selectedAsset.financialExposureINR)}</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Exposure Index</div>
                <div className="text-sm font-bold font-mono text-amber-300 mt-1">{(selectedAsset.exposureIndex * 100).toFixed(0)}%</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Control Weakness</div>
                <div className="text-sm font-bold font-mono text-amber-300 mt-1">{(selectedAsset.controlWeakness * 100).toFixed(0)}%</div>
              </div>
            </div>

            {/* Associated Vulnerabilities */}
            <div className="mb-6">
              <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2.5 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                Active Vulnerabilities & CVE Exposure
              </h4>
              <div className="space-y-2">
                {selectedAsset.associatedCVEs.map((cve) => (
                  <div key={cve} className="bg-slate-950/80 p-3 rounded-lg border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="font-mono text-xs font-bold text-cyan-300">{cve}</span>
                      <p className="text-[11px] text-slate-400 mt-0.5">High severity remote threat mapping directly to this host</p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedAsset(null);
                        setActiveTab("vulnerabilities");
                      }}
                      className="text-xs font-medium text-cyan-400 hover:text-cyan-300 flex items-center gap-1 bg-slate-800 px-2.5 py-1 rounded cursor-pointer"
                    >
                      View CVE <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Compliance & Governance Impact */}
            <div className="mb-6">
              <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2.5 flex items-center gap-1.5">
                <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
                Regulatory & Compliance Scopes
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedAsset.complianceImpact.map((item) => (
                  <span key={item} className="text-xs px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                    {item}
                  </span>
                ))}
                <span className="text-xs px-2.5 py-1 rounded-md bg-rose-500/10 text-rose-300 border border-rose-500/20 font-mono">
                  Data: {selectedAsset.dataClassification}
                </span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
              <button
                onClick={() => setSelectedAsset(null)}
                className="px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setSelectedAsset(null);
                  setActiveTab("investment-optimizer");
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors cursor-pointer"
              >
                Protect with Optimizer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
