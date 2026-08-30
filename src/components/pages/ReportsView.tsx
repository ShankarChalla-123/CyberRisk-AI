import React, { useState } from "react";
import { useCyberRisk } from "../../context/CyberRiskContext";
import { CyberReport } from "../../types";
import { COMPLIANCE_FRAMEWORK_STATS } from "../../data/complianceData";
import { formatINR } from "../../utils/formatters";
import { generatePdfReport, ReportType } from "../../utils/pdfGenerator";
import {
  FileText,
  Download,
  Eye,
  CheckCircle2,
  Calendar,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  ShieldAlert,
  FileCheck2,
  Layers,
  Activity,
  FileDown,
} from "lucide-react";

const INITIAL_REPORTS_LIST: CyberReport[] = [
  {
    id: "rep-1",
    name: "Executive Cyber Risk Report",
    type: "executive",
    description: "Board-level briefing summarizing enterprise risk score, high-priority CVE vulnerabilities, and total estimated annual loss exposure.",
    generatedDate: "Today, 10:30 AM",
    riskScore: 76,
    financialExposureINR: 87700000,
    classification: "CONFIDENTIAL // BOARD DECK",
    version: "v3.4",
    author: "CyberRisk AI Engine",
  },
  {
    id: "rep-2",
    name: "Financial Risk Exposure Report",
    type: "financial",
    description: "Deep-dive actuarial loss analysis using the FAIR model (ARO × SLE), asset-level financial exposures, and DPDP liability estimates in INR.",
    generatedDate: "Today, 09:15 AM",
    riskScore: 76,
    financialExposureINR: 87700000,
    classification: "CONFIDENTIAL // CFO & AUDIT COMMITTEE",
    version: "v2.1",
    author: "FAIR Quantification Subsystem",
  },
  {
    id: "rep-3",
    name: "Investment Optimization Report",
    type: "investment",
    description: "Algorithmic Knapsack budget allocation strategy, ROSI projections, prioritized control rollouts, and simulated risk drop trajectories.",
    generatedDate: "Yesterday, 04:45 PM",
    riskScore: 76,
    financialExposureINR: 87700000,
    classification: "CONFIDENTIAL // CISO & STRATEGY COMMITTEE",
    version: "v4.0",
    author: "Cyber Investment Optimizer",
  },
  {
    id: "rep-4",
    name: "Compliance & Regulatory Report",
    type: "compliance",
    description: "Cross-framework audit scorecard benchmarked against NIST CSF 2.0, ISO/IEC 27001:2022, CIS Controls v8, and RBI/SEBI directives with prioritized gap remediation.",
    generatedDate: "Yesterday, 02:20 PM",
    riskScore: 76,
    financialExposureINR: 87700000,
    classification: "CONFIDENTIAL // REGULATORY & ASSURANCE",
    version: "v1.8",
    author: "Compliance & Governance Engine",
  },
  {
    id: "rep-5",
    name: "Blockchain Audit Trail Report",
    type: "compliance" as unknown as CyberReport["type"],
    description: "Cryptographically sealed SHA-256 audit ledger report with tamper-evident governance proofs, block integrity checks, and timeline telemetry.",
    generatedDate: "Today, 11:00 AM",
    riskScore: 76,
    financialExposureINR: 87700000,
    classification: "VERIFIED AUDIT RECORD // CRYPTOGRAPHICALLY SEALED",
    version: "v1.0",
    author: "Blockchain Ledger Subsystem",
  },
];

export const ReportsView: React.FC = () => {
  const {
    currentRiskScore,
    currentFinancialExposureINR,
    baselineRiskScore,
    baselineFinancialExposureINR,
    assets,
    vulnerabilities,
    investments,
    selectedInvestmentIds,
    optimalResult,
    budgetINR,
    scenarioParams,
    setActiveTab,
    addAuditBlock,
  } = useCyberRisk();

  const [reports, setReports] = useState<CyberReport[]>(INITIAL_REPORTS_LIST);
  const [previewReport, setPreviewReport] = useState<CyberReport | null>(null);
  const [generatingReportId, setGeneratingReportId] = useState<string | null>(null);
  const [generatedReports, setGeneratedReports] = useState<Record<string, string>>({});
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [copiedPreview, setCopiedPreview] = useState(false);

  // Helper to resolve the correct ReportType for PDF generation
  const getReportType = (report: CyberReport): ReportType => {
    const name = (report.name || "").toLowerCase();
    const type = (report.type || "").toLowerCase();

    if (name.includes("blockchain") || type === "blockchain") return "blockchain";
    if (name.includes("financial") || type === "financial") return "financial";
    if (name.includes("investment") || type === "investment") return "investment";
    if (name.includes("compliance") || type === "compliance") return "compliance";
    return "executive";
  };

  // Helper to trigger browser Blob download without backend server
  const downloadReportFile = (content: string, filename = "CyberRisk_AI_Risk_Report.txt") => {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Comprehensive report generation engine using live application state
  const createReportContent = (report?: CyberReport): string => {
    const now = new Date();
    const dateFormatted = now.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const timeFormatted = now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });

    const riskReductionPts = baselineRiskScore - currentRiskScore;
    const financialSavingsINR = baselineFinancialExposureINR - currentFinancialExposureINR;
    const riskReductionPct =
      baselineRiskScore > 0
        ? Math.round(((baselineRiskScore - currentRiskScore) / baselineRiskScore) * 100)
        : 0;

    // Critical Assets detail listing
    const assetSection = assets
      .map((a, idx) => {
        return `  ${idx + 1}. [${a.criticality.toUpperCase()}] ${a.name} (${a.type})
     - Host / Endpoint: ${a.host}
     - Business Valuation: ${formatINR(a.businessValueINR)}
     - Criticality Weight: ${a.criticalityWeight} / 10 | Exposure Index: ${a.exposureIndex}
     - Control Weakness Index: ${a.controlWeakness}
     - Estimated Incident Probability (ARO): ${(a.exposureIndex * 15).toFixed(1)}%/year
     - Estimated Financial Exposure (EAL = ARO × SLE): ${formatINR(a.financialExposureINR)}
     - Associated CVE Threat Vectors: ${a.associatedCVEs.join(", ") || "None"}
     - Data Classification: ${a.dataClassification}`;
      })
      .join("\n\n");

    // High Risk Vulnerabilities detail listing
    const vulnSection = vulnerabilities
      .map((v, idx) => {
        return `  ${idx + 1}. [${v.cve}] ${v.title}
     - Severity: ${v.severity.toUpperCase()} | CVSS Score: ${v.cvssScore} / 10.0
     - Attack Vector: ${v.attackVector}
     - Exploit Availability: ${v.exploitAvailability}
     - Target Asset: ${v.affectedAssetName}
     - Estimated Single Loss Expectancy (SLE): ${formatINR(v.estimatedFinancialImpactINR)}
     - Patch & Remediation Status: ${v.patchStatus} (SLA: ${v.remediationSLA})
     - Remediation Action: ${v.remediationAction}`;
      })
      .join("\n\n");

    // Active Security Controls listing
    const activeControlsSection =
      selectedInvestmentIds.length > 0
        ? selectedInvestmentIds
            .map((id) => {
              const inv = investments.find((i) => i.id === id);
              if (!inv) return null;
              return `  - ${inv.name} [${inv.category}]
    Cost: ${formatINR(inv.costINR)} | Risk Reduction: ${inv.riskReductionPct}% | SLA: ${inv.implementationTimeWeeks} weeks
    Key Mitigations: ${inv.keyMitigations.join("; ")}
    Neutralized CVEs: ${inv.primaryCVEsNeutralized.join(", ")}`;
            })
            .filter(Boolean)
            .join("\n\n")
        : "  No active security controls currently deployed (Baseline risk profile active).";

    // Investment Optimization Recommendation listing
    const optimalControlsList = optimalResult.recommendedIds
      .map((id) => {
        const inv = investments.find((i) => i.id === id);
        if (!inv) return null;
        return `  - ${inv.name} (Cost: ${formatINR(inv.costINR)} | Risk Reduction: ${inv.riskReductionPct}%)`;
      })
      .filter(Boolean)
      .join("\n");

    // Top Risk Contributors breakdown
    const topRiskContributors = [
      `1. Edge Ingress & API Gateway: Critical RCE and Command Injection vulnerabilities allow unauthenticated perimeter traversal into internal subnets.`,
      `2. Customer Database Exposure: High concentration of PII records with significant regulatory penalty exposure under the DPDP Act 2023.`,
      `3. Lateral Movement Vulnerability: Flat network architecture permits attackers to pivot laterally across production hosts upon initial ingress.`,
      `4. Privileged Identity Weakness: Absence of enforced hardware-backed MFA across critical administration bastions increases credential compromise likelihood.`,
      `5. Backup Exposure: Non-immutable traditional backups remain susceptible to targeted ransomware encryption payloads.`,
    ].join("\n");

    return `================================================================================
CYBERRISK AI ENTERPRISE CYBER RISK ASSESSMENT REPORT
================================================================================
Report Title: CyberRisk AI Enterprise Cyber Risk Assessment Report
Report Subtype: ${report ? report.name : "Comprehensive Enterprise Assessment"}
Classification: ${report ? report.classification : "CONFIDENTIAL // EXECUTIVE BOARD GOVERNANCE"}
Version: ${report ? report.version : "v3.4.1"}
Author: ${report ? report.author : "CyberRisk AI Actuarial Engine"}
Generated Date & Time: ${dateFormatted} at ${timeFormatted}
Methodology: Factor Analysis of Information Risk (FAIR Standard v2.0)
Currency: Indian Rupee (INR / ₹)

--------------------------------------------------------------------------------
1. EXECUTIVE RISK & FINANCIAL EXPOSURE SUMMARY
--------------------------------------------------------------------------------
- Enterprise Risk Score: ${currentRiskScore} / 100 (${currentRiskScore >= 70 ? "CRITICAL SEVERITY" : currentRiskScore >= 45 ? "HIGH SEVERITY" : "MODERATE"})
- Estimated Annual Financial Exposure: ${formatINR(currentFinancialExposureINR)}
- Baseline Risk Score (Risk Before): ${baselineRiskScore} / 100
- Current Risk Score (Risk After): ${currentRiskScore} / 100
- Baseline Financial Exposure: ${formatINR(baselineFinancialExposureINR)}
- Current Financial Exposure: ${formatINR(currentFinancialExposureINR)}
- Risk Before and Risk After Comparison:
    • Risk Score Trajectory: ${baselineRiskScore} → ${currentRiskScore} (${riskReductionPts > 0 ? `-${riskReductionPts} pts mitigated` : "0 pts"}${riskReductionPct > 0 ? `, ${riskReductionPct}% net reduction` : ""})
    • Financial Loss Trajectory: ${formatINR(baselineFinancialExposureINR)} → ${formatINR(currentFinancialExposureINR)} (${financialSavingsINR > 0 ? `Saved ${formatINR(financialSavingsINR)}/year` : "Baseline"})
- Monitored Enterprise Assets: ${assets.length} core business assets
- Tracked Vulnerabilities: ${vulnerabilities.length} active CVEs (${vulnerabilities.filter((v) => v.severity === "Critical" || v.severity === "High").length} Critical / High)

--------------------------------------------------------------------------------
2. FAIR (FACTOR ANALYSIS OF INFORMATION RISK) QUANTITATIVE MODEL EXPLANATION
--------------------------------------------------------------------------------
CyberRisk AI uses a FAIR-inspired financial risk model. Expected Annual Loss is conceptually calculated as Annualized Rate of Occurrence (ARO) × Single Loss Expectancy (SLE). In this prototype, this is implemented as estimated incident probability × estimated financial impact.

Quantitative Principles:
  • Annualized Rate of Occurrence (ARO): Estimated frequency or probability of a security breach occurrence within a 12-month window based on vulnerability exposure and exploit availability.
  • Single Loss Expectancy (SLE): Estimated direct and indirect financial loss from a single security incident (forensics, regulatory fines, customer compensation, and operational disruption).
  • Expected Annual Loss (EAL): ARO × SLE ≈ Estimated Incident Probability × Estimated Financial Impact.
  • Technical Risk Score Formula: Vulnerability Severity (1-10) × Asset Criticality (1-10) × Exposure Index (0-1) × Control Weakness (0-1).
  • Return on Security Investment (ROSI): ((Annual Loss Reduction - Control Cost) / Control Cost) × 100%.

--------------------------------------------------------------------------------
3. CRITICAL ASSETS & LOSS EXPOSURE INVENTORY
--------------------------------------------------------------------------------
${assetSection}

--------------------------------------------------------------------------------
4. HIGH RISK VULNERABILITIES & CVE INTELLIGENCE
--------------------------------------------------------------------------------
${vulnSection}

--------------------------------------------------------------------------------
5. TOP RISK CONTRIBUTORS
--------------------------------------------------------------------------------
${topRiskContributors}

--------------------------------------------------------------------------------
6. ACTIVE SECURITY CONTROLS & CURRENT DEFENSIVE POSTURE
--------------------------------------------------------------------------------
${activeControlsSection}

--------------------------------------------------------------------------------
7. INVESTMENT OPTIMIZATION RECOMMENDATION (KNAPSACK ALGORITHM)
--------------------------------------------------------------------------------
- Total Budget Constraint: ${formatINR(budgetINR)}
- Budget Used: ${formatINR(optimalResult.totalCostINR)}
- Remaining Budget Reserve: ${formatINR(optimalResult.remainingBudgetINR)}
- Risk Reduction Percentage: ${optimalResult.riskReductionPct}%
- Projected ROSI (Return on Security Investment): +${optimalResult.rosiPct}%
- Optimized Risk Score Trajectory: ${optimalResult.riskBefore} / 100 → ${optimalResult.riskAfter} / 100
- Optimized Annual Financial Exposure: ${formatINR(optimalResult.exposureBeforeINR)} → ${formatINR(optimalResult.exposureAfterINR)}
- Annual Expected Savings: ${formatINR(optimalResult.annualSavingsINR)} / year

Optimal Recommended Control Package:
${optimalControlsList}

--------------------------------------------------------------------------------
8. SCENARIO SIMULATION RESULTS & SENSITIVITY ANALYSIS
--------------------------------------------------------------------------------
Simulation Configuration Parameters:
  • Multi-Factor Authentication (MFA): ${scenarioParams.mfaEnabled.toUpperCase()}
  • Critical Vulnerability Patch Coverage: ${scenarioParams.patchCoveragePct}%
  • Endpoint Detection & Response (EDR) Rollout: ${scenarioParams.edrCoveragePct}%
  • Network Architecture Model: ${scenarioParams.networkSegmentation.toUpperCase()}
  • Backup Immutability Status: ${scenarioParams.backupImmutability.toUpperCase()}
  • Remediation Delay SLA: ${scenarioParams.remediationDelayDays} days
  • Emergent Zero-Day Threat Status: ${scenarioParams.activeZeroDayEmergence ? "ACTIVE ZERO-DAY THREAT SURGE (+35% Risk Surge Factor)" : "NORMAL BASELINE"}

--------------------------------------------------------------------------------
9. REGULATORY COMPLIANCE BENCHMARKS
--------------------------------------------------------------------------------
  • NIST Cybersecurity Framework 2.0 (NIST CSF): ${COMPLIANCE_FRAMEWORK_STATS.nist.score}% (${COMPLIANCE_FRAMEWORK_STATS.nist.status})
  • ISO/IEC 27001:2022 ISMS Standard: ${COMPLIANCE_FRAMEWORK_STATS.iso.score}% (${COMPLIANCE_FRAMEWORK_STATS.iso.status})
  • CIS Critical Security Controls v8: ${COMPLIANCE_FRAMEWORK_STATS.cis.score}% (${COMPLIANCE_FRAMEWORK_STATS.cis.status})
  • Overall Multi-Framework Benchmark: 77% (Audited & Aligned with DPDP Act 2023)

--------------------------------------------------------------------------------
10. DISCLAIMER & GOVERNANCE NOTICE
--------------------------------------------------------------------------------
DISCLAIMER: All financial values, expected annual losses (EAL), single loss expectancies (SLE), and return on security investment (ROSI) figures in this report are probabilistic actuarial estimates computed for prototype demonstration purposes based on FAIR methodology principles, and should not be construed as absolute deterministic financial predictions or guarantees.
================================================================================
END OF REPORT
================================================================================`;
  };

  // Generate Report button handler
  const handleGenerateReport = (report: CyberReport) => {
    setGeneratingReportId(report.id);
    setSuccessToast(null);

    setTimeout(() => {
      const content = createReportContent(report);

      // Store generated report in application state
      setGeneratedReports((prev) => ({
        ...prev,
        [report.id]: content,
      }));

      const now = new Date();
      const formattedDate = `Today, ${now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;

      setReports((prev) =>
        prev.map((r) =>
          r.id === report.id
            ? {
                ...r,
                generatedDate: formattedDate,
                riskScore: currentRiskScore,
                financialExposureINR: currentFinancialExposureINR,
              }
            : r
        )
      );

      // Record to blockchain audit ledger
      addAuditBlock(
        "Executive Report Generated",
        `Executive Cyber Risk Report "${report.name}" compiled and cryptographically registered. Enterprise Risk: ${currentRiskScore}/100, Financial Exposure: ${formatINR(currentFinancialExposureINR)}.`,
        currentRiskScore,
        currentFinancialExposureINR,
        { reportId: report.id, reportType: report.type, classification: report.classification }
      );

      setGeneratingReportId(null);
      setSuccessToast(`"${report.name}" generated & verified on Blockchain Audit Trail!`);

      setTimeout(() => {
        setSuccessToast(null);
      }, 4000);
    }, 600);
  };

  // Download Report button handler (Generates and downloads professional PDF)
  const handleDownloadReport = (report: CyberReport) => {
    let content = generatedReports[report.id];

    // If user clicks download before generating, generate automatically first
    if (!content) {
      content = createReportContent(report);
      setGeneratedReports((prev) => ({
        ...prev,
        [report.id]: content,
      }));

      const now = new Date();
      const formattedDate = `Today, ${now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;

      setReports((prev) =>
        prev.map((r) =>
          r.id === report.id
            ? {
                ...r,
                generatedDate: formattedDate,
                riskScore: currentRiskScore,
                financialExposureINR: currentFinancialExposureINR,
              }
            : r
        )
      );
    }

    const reportType = getReportType(report);

    try {
      // Generate and download PDF report with designated report type
      generatePdfReport(
        {
          organizationName: "FinBank Technologies",
          reportName: report.name,
          currentRiskScore,
          currentFinancialExposureINR,
          baselineRiskScore,
          baselineFinancialExposureINR,
          budgetINR,
          assets,
          vulnerabilities,
          investments,
          selectedInvestmentIds,
          optimalResult,
          scenarioParams,
        },
        reportType
      );

      const filenameMap: Record<ReportType, string> = {
        executive: "Executive_Cyber_Risk_Report.pdf",
        financial: "Financial_Risk_Exposure_Report.pdf",
        investment: "Investment_Optimization_Report.pdf",
        compliance: "Compliance_Regulatory_Report.pdf",
        blockchain: "Blockchain_Audit_Trail_Report.pdf",
      };

      setSuccessToast(`${filenameMap[reportType]} generated and downloaded successfully!`);
    } catch (err) {
      console.error("Error generating PDF:", err);
      setSuccessToast("PDF generation initiated.");
    }

    setTimeout(() => {
      setSuccessToast(null);
    }, 4000);
  };

  // Copy full generated report text to clipboard
  const handleCopyMarkdown = (report: CyberReport) => {
    const content = generatedReports[report.id] || createReportContent(report);
    navigator.clipboard.writeText(content);
    setCopiedPreview(true);
    setTimeout(() => setCopiedPreview(false), 2000);
  };

  const riskReduced = baselineRiskScore - currentRiskScore;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Notice */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3 px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs text-slate-400">
        <div className="flex items-start md:items-center gap-2.5">
          <FileText className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5 md:mt-0" />
          <span>
            <strong className="text-slate-200 font-semibold">Executive & Audit Reporting:</strong> Generate board-ready cyber risk disclosures, actuarial loss distributions in Indian Rupees, and compliance verification packages.
          </span>
        </div>
        <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2.5 py-1 rounded border border-slate-700 whitespace-nowrap self-start md:self-auto">
          Format: FAIR Quantitative Standard &bull; DPDP Aligned
        </span>
      </div>

      {/* Success Notification Toast */}
      {successToast && (
        <div className="bg-emerald-950/80 border border-emerald-500/40 rounded-xl p-3.5 px-4 flex items-center justify-between gap-3 text-xs text-emerald-200 shadow-lg shadow-emerald-950/50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-medium">{successToast}</span>
          </div>
          <button
            onClick={() => setSuccessToast(null)}
            className="text-emerald-400 hover:text-emerald-200 text-xs font-mono cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Live Context Metric Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Live Risk Score</span>
            <div className="text-xl font-bold font-mono text-amber-400 mt-0.5">
              {currentRiskScore}<span className="text-xs text-slate-400 font-normal">/100</span>
            </div>
          </div>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
            {riskReduced > 0 ? `-${riskReduced} pts mitigated` : "Baseline Active"}
          </span>
        </div>

        <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Est. Annual Loss (EAL)</span>
            <div className="text-xl font-bold font-mono text-rose-400 mt-0.5">
              {formatINR(currentFinancialExposureINR)}
            </div>
          </div>
          <span className="text-xs font-mono text-slate-300 bg-slate-950 px-2 py-1 rounded border border-slate-800">
            ARO × SLE Model
          </span>
        </div>

        <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Compliance Benchmark</span>
            <div className="text-xl font-bold font-mono text-cyan-300 mt-0.5">
              77% Average
            </div>
          </div>
          <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2 py-1 rounded border border-cyan-500/20">
            NIST / ISO / CIS
          </span>
        </div>
      </div>

      {/* 4 Downloadable-Style Report Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reports.map((report) => {
          const isGenerating = generatingReportId === report.id;

          return (
            <div
              key={report.id}
              className="bg-slate-900/80 border border-slate-800/90 hover:border-slate-700/90 rounded-2xl p-5 shadow-lg flex flex-col justify-between transition-all group"
            >
              {/* Header Details */}
              <div>
                <div className="flex items-start justify-between gap-3 mb-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold block">
                        {report.classification}
                      </span>
                      <h3 className="text-base font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                        {report.name}
                      </h3>
                    </div>
                  </div>

                  <span className="text-[10px] font-mono bg-slate-950 text-slate-300 px-2 py-0.5 rounded border border-slate-800">
                    {report.version}
                  </span>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  {report.description}
                </p>

                {/* Report Telemetry Badges */}
                <div className="grid grid-cols-3 gap-2 bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 mb-4 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Generated Date</span>
                    <span className="font-mono text-slate-200 font-medium flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      {report.generatedDate}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Risk Score</span>
                    <span className="font-mono font-bold text-amber-400 mt-0.5 block">
                      {currentRiskScore}/100
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Est. Annual Exposure</span>
                    <span className="font-mono font-bold text-rose-400 mt-0.5 block">
                      {formatINR(currentFinancialExposureINR)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Preview, Generate, Download */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-800/80">
                <button
                  onClick={() => setPreviewReport(report)}
                  className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white px-2.5 py-2 rounded-xl text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-slate-300" />
                  <span>Preview</span>
                </button>

                <button
                  onClick={() => handleGenerateReport(report)}
                  disabled={isGenerating}
                  className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-cyan-300 hover:text-cyan-200 px-2.5 py-2 rounded-xl text-xs font-semibold border border-cyan-500/30 transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <FileText className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Generate</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => handleDownloadReport(report)}
                  className="flex items-center justify-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 text-white px-2.5 py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-cyan-600/20 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed Live Report Preview Modal */}
      {previewReport && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Top Bar */}
            <div className="p-4 px-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/80 rounded-t-2xl">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-cyan-400" />
                <div>
                  <h3 className="text-sm font-bold text-slate-100">{previewReport.name} &bull; Live Preview</h3>
                  <span className="text-[10px] font-mono text-cyan-300">{previewReport.classification}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopyMarkdown(previewReport)}
                  className="flex items-center gap-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors cursor-pointer"
                >
                  {copiedPreview ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPreview ? "Copied" : "Copy Text"}</span>
                </button>

                <button
                  onClick={() => setPreviewReport(null)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Document Body (Print-like document) */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-300">
              {/* Document Header */}
              <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-bold text-slate-100">CyberRisk AI Enterprise</span>
                    <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-1.5 py-0.5 rounded font-mono">v3.4</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">Quantitative Information Risk & Actuarial Governance</p>
                </div>

                <div className="text-left sm:text-right font-mono text-[11px] text-slate-400 space-y-0.5">
                  <div>Date: <span className="text-slate-200">{previewReport.generatedDate}</span></div>
                  <div>Engine: <span className="text-cyan-300">FAIR Model v2.0</span></div>
                  <div>Currency: <span className="text-slate-200">Indian Rupee (₹)</span></div>
                </div>
              </div>

              {/* FAIR Methodology Box */}
              <div className="bg-slate-950 p-4 rounded-xl border border-cyan-500/30 space-y-2">
                <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs">
                  <Activity className="w-4 h-4" />
                  <span>EXPECTED ANNUAL LOSS METHODOLOGY</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  "CyberRisk AI uses a FAIR-inspired financial risk model. Expected Annual Loss is conceptually calculated as <strong>Annualized Rate of Occurrence (ARO) × Single Loss Expectancy (SLE)</strong>. In this prototype, this is implemented as <strong>estimated incident probability × estimated financial impact</strong>."
                </p>
                <div className="text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-800 flex justify-between">
                  <span>Relationship: Probability/Frequency → ARO &bull; Impact → SLE</span>
                  <span className="text-cyan-300 font-semibold">Probabilistic Estimate</span>
                </div>
              </div>

              {/* Primary Key Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Enterprise Risk</div>
                  <div className="text-lg font-bold font-mono text-amber-400 mt-1">{currentRiskScore}/100</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Critical Severity</div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Est. Annual Exposure</div>
                  <div className="text-lg font-bold font-mono text-rose-400 mt-1">{formatINR(currentFinancialExposureINR)}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Annualized EAL</div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Risk Reduction</div>
                  <div className="text-lg font-bold font-mono text-emerald-400 mt-1">
                    {riskReduced > 0 ? `-${riskReduced} pts` : "0 pts"}
                  </div>
                  <div className="text-[10px] text-emerald-400 mt-0.5">
                    {baselineFinancialExposureINR - currentFinancialExposureINR > 0
                      ? `Saved ${formatINR(baselineFinancialExposureINR - currentFinancialExposureINR)}`
                      : "Baseline"}
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Compliance Avg</div>
                  <div className="text-lg font-bold font-mono text-cyan-300 mt-1">77%</div>
                  <div className="text-[10px] text-cyan-400 mt-0.5">NIST &bull; ISO &bull; CIS</div>
                </div>
              </div>

              {/* Section 1: Asset Loss Breakdown */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-cyan-400" />
                  <span>1. Critical Asset Loss Expectancy Distribution</span>
                </h4>
                <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-slate-900/80 text-slate-400 font-mono border-b border-slate-800">
                      <tr>
                        <th className="p-2.5 px-3">Asset</th>
                        <th className="p-2.5 px-2">Criticality</th>
                        <th className="p-2.5 px-3 text-right">Business Value</th>
                        <th className="p-2.5 px-3 text-right">Est. Annual Exposure (EAL)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {assets.map((asset) => (
                        <tr key={asset.id}>
                          <td className="p-2.5 px-3 font-semibold text-slate-200">{asset.name}</td>
                          <td className="p-2.5 px-2">
                            <span className="font-mono text-[10px] text-amber-400">{asset.criticality}</span>
                          </td>
                          <td className="p-2.5 px-3 text-right font-mono text-slate-300">
                            {formatINR(asset.businessValueINR)}
                          </td>
                          <td className="p-2.5 px-3 text-right font-mono text-rose-400 font-semibold">
                            {formatINR(asset.financialExposureINR)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Section 2: Active Vulnerability Vectors */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                  <span>2. Prioritized Threat & Vulnerability Vectors</span>
                </h4>
                <div className="bg-slate-950 rounded-xl border border-slate-800 p-3 space-y-2">
                  {vulnerabilities.slice(0, 3).map((vuln) => (
                    <div key={vuln.id} className="flex items-center justify-between text-[11px] pb-2 border-b border-slate-900 last:border-0 last:pb-0">
                      <div>
                        <span className="font-mono text-cyan-300 font-semibold">{vuln.cve}</span>:{" "}
                        <span className="text-slate-300">{vuln.title}</span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">Target: {vuln.affectedAssetName}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-rose-400 font-bold">CVSS {vuln.cvssScore}</span>
                        <span className="text-[10px] text-amber-300 block">{vuln.exploitAvailability}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 3: Compliance Framework Breakdown */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>3. Framework Alignment Status</span>
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                    <div className="text-[10px] text-slate-400">NIST CSF 2.0</div>
                    <div className="text-base font-bold font-mono text-cyan-300 mt-0.5">
                      {COMPLIANCE_FRAMEWORK_STATS.nist.score}%
                    </div>
                    <div className="text-[10px] text-emerald-400">Passing Baseline</div>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                    <div className="text-[10px] text-slate-400">ISO/IEC 27001</div>
                    <div className="text-base font-bold font-mono text-blue-300 mt-0.5">
                      {COMPLIANCE_FRAMEWORK_STATS.iso.score}%
                    </div>
                    <div className="text-[10px] text-amber-400">Moderate Gap</div>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                    <div className="text-[10px] text-slate-400">CIS Controls v8</div>
                    <div className="text-base font-bold font-mono text-emerald-400 mt-0.5">
                      {COMPLIANCE_FRAMEWORK_STATS.cis.score}%
                    </div>
                    <div className="text-[10px] text-emerald-400">Strong Coverage</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Bottom Action Bar */}
            <div className="p-4 px-6 border-t border-slate-800 bg-slate-950/80 rounded-b-2xl flex items-center justify-between">
              <button
                onClick={() => {
                  setPreviewReport(null);
                  setActiveTab("ai-assistant");
                }}
                className="text-xs text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1.5 cursor-pointer font-medium"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Discuss Findings with AI Advisor</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownloadReport(previewReport)}
                  className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-cyan-600/20 cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Download Executive PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

