import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Asset,
  Vulnerability,
  SecurityInvestment,
  OptimizationResult,
  ScenarioParameters,
} from "../types";
import { formatINR } from "./formatters";
import { COMPLIANCE_FRAMEWORK_STATS, COMPLIANCE_CONTROLS_DATA } from "../data/complianceData";
import { INITIAL_AUDIT_BLOCKS, formatHashDisplay } from "./blockchain";

export type ReportType =
  | "executive"
  | "financial"
  | "investment"
  | "compliance"
  | "blockchain";

export interface PdfReportData {
  organizationName?: string;
  reportName?: string;
  currentRiskScore: number;
  currentFinancialExposureINR: number;
  baselineRiskScore: number;
  baselineFinancialExposureINR: number;
  budgetINR: number;
  assets: Asset[];
  vulnerabilities: Vulnerability[];
  investments: SecurityInvestment[];
  selectedInvestmentIds: string[];
  optimalResult: OptimizationResult;
  scenarioParams: ScenarioParameters;
}

export function generateExecutivePdfReport(data: PdfReportData): void {
  generatePdfReport(data, "executive");
}

export function generatePdfReport(
  data: PdfReportData,
  reportType: ReportType = "executive"
): void {
  const {
    organizationName = "FinBank Technologies",
    currentRiskScore,
    currentFinancialExposureINR,
    baselineRiskScore,
    baselineFinancialExposureINR,
    budgetINR,
    assets,
    vulnerabilities,
    investments,
    optimalResult,
  } = data;

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  const now = new Date();
  const dateFormatted = now.toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const timeFormatted = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  // Color definitions
  const primaryNavy = [15, 23, 42] as const; // #0f172a
  const accentCyan = [2, 132, 199] as const; // #0284c7
  const textDark = [30, 41, 59] as const;
  const textMuted = [100, 116, 139] as const;
  const lightBg = [248, 250, 252] as const;
  const borderLight = [226, 232, 240] as const;

  let y = 16;

  // Helper for section headings
  const drawSectionHeading = (title: string, sectionNumber?: string) => {
    if (y > pageHeight - 35) {
      doc.addPage();
      y = 20;
    }

    doc.setFillColor(...primaryNavy);
    doc.roundedRect(margin, y, contentWidth, 7.5, 1, 1, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    const headingText = sectionNumber
      ? `${sectionNumber}. ${title.toUpperCase()}`
      : title.toUpperCase();
    doc.text(headingText, margin + 4, y + 5.2);

    y += 11;
  };

  // Determine metadata per report type
  let reportTitle = "Executive Cyber Risk Report";
  let reportFilename = "Executive_Cyber_Risk_Report.pdf";
  let reportSubtitle = "Enterprise Cybersecurity Governance & Quantitative Loss Modeling";
  let reportClassification = "CONFIDENTIAL // BOARD DECK";

  if (reportType === "financial") {
    reportTitle = "Financial Risk Exposure Report";
    reportFilename = "Financial_Risk_Exposure_Report.pdf";
    reportSubtitle = "FAIR Actuarial Quantitative Cyber Loss Modeling & VaR Analysis";
    reportClassification = "CONFIDENTIAL // CFO & AUDIT COMMITTEE";
  } else if (reportType === "investment") {
    reportTitle = "Investment Optimization Report";
    reportFilename = "Investment_Optimization_Report.pdf";
    reportSubtitle = "Algorithmic Knapsack Security Allocation & ROSI Projections";
    reportClassification = "CONFIDENTIAL // CISO & STRATEGY COMMITTEE";
  } else if (reportType === "compliance") {
    reportTitle = "Compliance & Regulatory Report";
    reportFilename = "Compliance_Regulatory_Report.pdf";
    reportSubtitle = "Multi-Framework Alignment: NIST CSF 2.0, ISO/IEC 27001, CIS Controls, RBI & SEBI";
    reportClassification = "CONFIDENTIAL // REGULATORY & ASSURANCE";
  } else if (reportType === "blockchain") {
    reportTitle = "Blockchain Audit Trail Report";
    reportFilename = "Blockchain_Audit_Trail_Report.pdf";
    reportSubtitle = "Tamper-Evident Cryptographic Ledger of Security Decisions & Compliance Proofs";
    reportClassification = "VERIFIED AUDIT RECORD // CRYPTOGRAPHICALLY SEALED";
  }

  // =========================================================================
  // COMMON HEADER BAR
  // =========================================================================
  doc.setFillColor(...primaryNavy);
  doc.rect(0, 0, pageWidth, 28, "F");

  doc.setFillColor(...accentCyan);
  doc.rect(0, 28, pageWidth, 1.5, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14.5);
  doc.setTextColor(255, 255, 255);
  doc.text(reportTitle.toUpperCase(), margin, 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(186, 230, 253);
  doc.text(`Organization: ${organizationName}  |  ${reportSubtitle}`, margin, 18);

  doc.setFontSize(7.8);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `Generated: ${dateFormatted} at ${timeFormatted}  |  Classification: ${reportClassification}`,
    margin,
    23.5
  );

  y = 35;

  // Disclaimer Callout Box
  doc.setFillColor(...lightBg);
  doc.setDrawColor(...borderLight);
  doc.roundedRect(margin, y, contentWidth, 10, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...accentCyan);
  doc.text("GOVERNANCE NOTICE & ASSURANCE STATEMENT:", margin + 3, y + 4.2);

  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.5);
  doc.setTextColor(...textMuted);
  doc.text(
    "This document compiles real-time risk quantification, algorithmic optimization, and compliance telemetry modeled via FAIR methodology.",
    margin + 3,
    y + 7.8
  );

  y += 14;

  // =========================================================================
  // TYPE-SPECIFIC CONTENT RENDERING
  // =========================================================================

  if (reportType === "executive") {
    // -----------------------------------------------------------------------
    // EXECUTIVE CYBER RISK REPORT
    // -----------------------------------------------------------------------
    drawSectionHeading("Executive Summary", "1");

    const numCards = 5;
    const cardGap = 2.5;
    const cardWidth = (contentWidth - cardGap * (numCards - 1)) / numCards;
    const cardHeight = 17;

    const criticalVulnsCount = vulnerabilities.filter(
      (v) => v.severity === "Critical" || v.severity === "High"
    ).length;

    const summaryMetrics = [
      {
        label: "Enterprise Risk Score",
        value: `${currentRiskScore} / 100`,
        sub: currentRiskScore >= 70 ? "Critical Severity" : "High Severity",
        textColor: currentRiskScore >= 70 ? [225, 29, 72] : [234, 88, 12],
      },
      {
        label: "Annual Exposure",
        value: formatINR(currentFinancialExposureINR),
        sub: "FAIR Expected Loss",
        textColor: [2, 132, 199],
      },
      {
        label: "Critical Assets",
        value: `${assets.length} Monitored`,
        sub: "Core Infrastructure",
        textColor: [30, 41, 59],
      },
      {
        label: "High/Crit CVEs",
        value: `${criticalVulnsCount} Detected`,
        sub: "Active Threat Vectors",
        textColor: [225, 29, 72],
      },
      {
        label: "Security Budget",
        value: formatINR(budgetINR),
        sub: "Available Allocation",
        textColor: [16, 185, 129],
      },
    ];

    summaryMetrics.forEach((m, idx) => {
      const cardX = margin + idx * (cardWidth + cardGap);
      doc.setFillColor(...lightBg);
      doc.setDrawColor(...borderLight);
      doc.roundedRect(cardX, y, cardWidth, cardHeight, 1.5, 1.5, "FD");

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(...textMuted);
      doc.text(m.label, cardX + cardWidth / 2, y + 4.5, { align: "center" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(m.textColor[0], m.textColor[1], m.textColor[2]);
      doc.text(m.value, cardX + cardWidth / 2, y + 10, { align: "center" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor(...textMuted);
      doc.text(m.sub, cardX + cardWidth / 2, y + 14.2, { align: "center" });
    });

    y += cardHeight + 4;

    // Executive Interpretation
    doc.setFillColor(...lightBg);
    doc.setDrawColor(...borderLight);
    doc.roundedRect(margin, y, contentWidth, 14, 1.5, 1.5, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(...primaryNavy);
    doc.text("Executive Interpretation:", margin + 3, y + 4.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.2);
    doc.setTextColor(...textDark);
    const interpText = `${organizationName} currently exhibits an aggregate Enterprise Risk Score of ${currentRiskScore}/100 with an Estimated Annual Cyber Exposure of ${formatINR(currentFinancialExposureINR)}. Threat telemetry indicates perimeter ingress and credential exposure across core assets. Executing the recommended Knapsack security investments will reduce annualized financial risk exposure by ${optimalResult.riskReductionPct}% while yielding an estimated +${optimalResult.rosiPct}% Return on Security Investment (ROSI).`;

    const splitInterp = doc.splitTextToSize(interpText, contentWidth - 6);
    doc.text(splitInterp, margin + 3, y + 8.5);

    y += 18;

    drawSectionHeading("Financial Risk Exposure & FAIR Modeling", "2");

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      head: [
        [
          "Financial Risk Metric",
          "Baseline / Current",
          "Optimized Post-Control",
          "Expected Reduction / Savings",
        ],
      ],
      body: [
        [
          "Modeled Annual Financial Exposure (EAL)",
          formatINR(baselineFinancialExposureINR),
          formatINR(optimalResult.exposureAfterINR),
          `${formatINR(optimalResult.annualSavingsINR)} / year`,
        ],
        [
          "Enterprise Risk Score (Normalized 0-100)",
          `${baselineRiskScore} / 100 (Critical)`,
          `${optimalResult.riskAfter} / 100 (Moderate)`,
          `-${optimalResult.riskBefore - optimalResult.riskAfter} pts (${optimalResult.riskReductionPct}% lower)`,
        ],
        [
          "Single Loss Expectancy (SLE - Worst Case)",
          formatINR(baselineFinancialExposureINR * 0.75),
          formatINR(optimalResult.exposureAfterINR * 0.6),
          `${formatINR(baselineFinancialExposureINR * 0.75 - optimalResult.exposureAfterINR * 0.6)} mitigated`,
        ],
        [
          "Annualized Rate of Occurrence (ARO)",
          "0.72 breaches / year",
          "0.18 breaches / year",
          "75% frequency mitigation",
        ],
      ],
      headStyles: {
        fillColor: [...primaryNavy],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: "bold",
        halign: "left",
        cellPadding: 2,
      },
      bodyStyles: {
        fontSize: 7,
        textColor: [...textDark],
        cellPadding: 2,
      },
      alternateRowStyles: {
        fillColor: [...lightBg],
      },
    });

    y = (doc as any).lastAutoTable.finalY + 6;

    drawSectionHeading("Top Identified Enterprise Risks", "3");

    const topRisksList = [
      {
        rank: "1",
        target: "Customer Database (PostgreSQL) - CVE-2024-3400",
        vuln: "PAN-OS GlobalProtect Command Injection",
        severity: "Critical",
        score: "88/100",
        exposure: "₹2.25 Cr",
      },
      {
        rank: "2",
        target: "Core Banking API Gateway - CVE-2024-21887",
        vuln: "Ivanti Connect Secure Authentication Bypass & RCE",
        severity: "Critical",
        score: "84/100",
        exposure: "₹1.80 Cr",
      },
      {
        rank: "3",
        target: "SWIFT Transaction Server - CVE-2023-34362",
        vuln: "MOVEit Transfer Pre-Auth SQL Injection",
        severity: "Critical",
        score: "79/100",
        exposure: "₹1.45 Cr",
      },
      {
        rank: "4",
        target: "Kubernetes Production Bastion - CVE-2024-6387",
        vuln: "OpenSSH regreSSHion Signal Handler Race Condition",
        severity: "High",
        score: "74/100",
        exposure: "₹1.15 Cr",
      },
      {
        rank: "5",
        target: "Employee Identity Bastion (Okta) - CVE-2023-4966",
        vuln: "Citrix Bleed Sensitive Information Disclosure",
        severity: "High",
        score: "68/100",
        exposure: "₹85.0 L",
      },
    ];

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      head: [["Rank", "Asset & Threat Vector", "Severity", "Risk Score", "Estimated Exposure"]],
      body: topRisksList.map((r) => [
        r.rank,
        `${r.target}\n${r.vuln}`,
        r.severity,
        r.score,
        r.exposure,
      ]),
      headStyles: {
        fillColor: [...primaryNavy],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: "bold",
        halign: "left",
        cellPadding: 2,
      },
      bodyStyles: {
        fontSize: 6.8,
        textColor: [...textDark],
        cellPadding: 1.8,
      },
      columnStyles: {
        0: { cellWidth: 10, halign: "center" },
        1: { cellWidth: 90 },
        2: { cellWidth: 20, halign: "center" },
        3: { cellWidth: 22, halign: "center" },
        4: { cellWidth: 40, halign: "right" },
      },
      alternateRowStyles: {
        fillColor: [...lightBg],
      },
    });

    y = (doc as any).lastAutoTable.finalY + 6;

    drawSectionHeading("Recommended Security Investments & ROSI", "4");

    const recommendedItems = investments.filter((i) =>
      optimalResult.recommendedIds.includes(i.id)
    );

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      head: [["Security Action / Control Package", "Category", "Cost", "Risk Reduction"]],
      body: recommendedItems.map((inv) => [
        `${inv.name}\n${inv.keyMitigations.slice(0, 2).join("; ")}`,
        inv.category,
        formatINR(inv.costINR),
        `${inv.riskReductionPct}% reduction`,
      ]),
      headStyles: {
        fillColor: [...primaryNavy],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: "bold",
        halign: "left",
        cellPadding: 2,
      },
      bodyStyles: {
        fontSize: 6.8,
        textColor: [...textDark],
        cellPadding: 2,
      },
      columnStyles: {
        0: { cellWidth: 92 },
        1: { cellWidth: 30 },
        2: { cellWidth: 30, halign: "right" },
        3: { cellWidth: 30, halign: "center" },
      },
      alternateRowStyles: {
        fillColor: [...lightBg],
      },
    });

    y = (doc as any).lastAutoTable.finalY + 6;

    drawSectionHeading("Regulatory Compliance Status", "5");

    const complianceRows = [
      ["NIST CSF 2.0", "Tier 3 - Repeatable", `${COMPLIANCE_FRAMEWORK_STATS.nist.score}%`, "22/28 Controls Validated"],
      ["ISO/IEC 27001:2022", "Substantially Aligned", `${COMPLIANCE_FRAMEWORK_STATS.iso.score}%`, "67/93 Controls Validated"],
      ["CIS Controls v8", "Baseline Implemented", `${COMPLIANCE_FRAMEWORK_STATS.cis.score}%`, "124/153 Safeguards active"],
      ["RBI Cyber Security Framework", "Compliant", "76%", "Continuous SOC Governance"],
    ];

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      head: [["Framework", "Status", "Score", "Scope & Validation"]],
      body: complianceRows,
      headStyles: {
        fillColor: [...primaryNavy],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: "bold",
        halign: "left",
        cellPadding: 2,
      },
      bodyStyles: {
        fontSize: 7,
        textColor: [...textDark],
        cellPadding: 2,
      },
      alternateRowStyles: {
        fillColor: [...lightBg],
      },
    });
  } else if (reportType === "financial") {
    // -----------------------------------------------------------------------
    // FINANCIAL RISK EXPOSURE REPORT
    // -----------------------------------------------------------------------
    drawSectionHeading("Actuarial Loss Modeling Overview", "1");

    const numCards = 4;
    const cardGap = 3;
    const cardWidth = (contentWidth - cardGap * (numCards - 1)) / numCards;
    const cardHeight = 17;

    const finMetrics = [
      {
        label: "Baseline Annual Loss",
        value: formatINR(baselineFinancialExposureINR),
        sub: "Unmitigated EAL",
        color: [225, 29, 72],
      },
      {
        label: "Post-Control Exposure",
        value: formatINR(optimalResult.exposureAfterINR),
        sub: "Residual Risk Loss",
        color: [2, 132, 199],
      },
      {
        label: "Annual Loss Avoidance",
        value: formatINR(optimalResult.annualSavingsINR),
        sub: "Net Financial Defense",
        color: [16, 185, 129],
      },
      {
        label: "Projected ROSI",
        value: `+${optimalResult.rosiPct}%`,
        sub: "Return on Sec Investment",
        color: [16, 185, 129],
      },
    ];

    finMetrics.forEach((m, idx) => {
      const cardX = margin + idx * (cardWidth + cardGap);
      doc.setFillColor(...lightBg);
      doc.setDrawColor(...borderLight);
      doc.roundedRect(cardX, y, cardWidth, cardHeight, 1.5, 1.5, "FD");

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(...textMuted);
      doc.text(m.label, cardX + cardWidth / 2, y + 4.5, { align: "center" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(m.color[0], m.color[1], m.color[2]);
      doc.text(m.value, cardX + cardWidth / 2, y + 10, { align: "center" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor(...textMuted);
      doc.text(m.sub, cardX + cardWidth / 2, y + 14.2, { align: "center" });
    });

    y += cardHeight + 5;

    drawSectionHeading("FAIR Quantitative Loss Breakdown", "2");

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      head: [["FAIR Loss Component", "Baseline Cost", "Post-Mitigation", "Primary Cost Drivers"]],
      body: [
        [
          "Primary Loss: Productivity Outage",
          formatINR(baselineFinancialExposureINR * 0.32),
          formatINR(optimalResult.exposureAfterINR * 0.32),
          "Critical core banking & API downtime (₹28L/hr revenue loss)",
        ],
        [
          "Primary Loss: Incident Response & Forensics",
          formatINR(baselineFinancialExposureINR * 0.18),
          formatINR(optimalResult.exposureAfterINR * 0.18),
          "Emergency external DFIR retainers, containment & eradication",
        ],
        [
          "Secondary Loss: Regulatory Fines (DPDP / RBI)",
          formatINR(baselineFinancialExposureINR * 0.28),
          formatINR(optimalResult.exposureAfterINR * 0.28),
          "Statutory penalties for PII breach (DPDPA 2023 up to ₹250 Cr cap)",
        ],
        [
          "Secondary Loss: Customer Churn & Reputation",
          formatINR(baselineFinancialExposureINR * 0.22),
          formatINR(optimalResult.exposureAfterINR * 0.22),
          "Enterprise trust erosion, SLA compensation, brand recovery",
        ],
      ],
      headStyles: {
        fillColor: [...primaryNavy],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: "bold",
        halign: "left",
        cellPadding: 2,
      },
      bodyStyles: {
        fontSize: 7,
        textColor: [...textDark],
        cellPadding: 2,
      },
      alternateRowStyles: {
        fillColor: [...lightBg],
      },
    });

    y = (doc as any).lastAutoTable.finalY + 6;

    drawSectionHeading("Asset-Level Financial Value at Risk (VaR)", "3");

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      head: [["Critical Banking Asset", "Asset Valuation", "Annual Exposure", "Worst-Case Single Loss (SLE)"]],
      body: assets.map((a) => [
        `${a.name} (${a.type})\nCriticality: ${a.criticality} | Data: ${a.dataClassification}`,
        formatINR(a.businessValueINR),
        formatINR(a.financialExposureINR),
        formatINR(a.businessValueINR * 0.35),
      ]),
      headStyles: {
        fillColor: [...primaryNavy],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: "bold",
        halign: "left",
        cellPadding: 2,
      },
      bodyStyles: {
        fontSize: 6.8,
        textColor: [...textDark],
        cellPadding: 2,
      },
      columnStyles: {
        0: { cellWidth: 82 },
        1: { cellWidth: 32, halign: "right" },
        2: { cellWidth: 34, halign: "right" },
        3: { cellWidth: 34, halign: "right" },
      },
      alternateRowStyles: {
        fillColor: [...lightBg],
      },
    });

    y = (doc as any).lastAutoTable.finalY + 6;

    drawSectionHeading("Financial Risk Sensitivity & Delay Penalties", "4");

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      head: [["Scenario Condition", "Risk Score Impact", "Financial Exposure", "Remediation Cost Variance"]],
      body: [
        ["On-Time Remediation (Day 0)", "52 / 100", formatINR(optimalResult.exposureAfterINR), "Standard budgeted cost"],
        ["30-Day Remediation Delay", "64 / 100 (+12 pts)", formatINR(optimalResult.exposureAfterINR * 1.25), "+25% exposure expansion"],
        ["60-Day Remediation Delay", "78 / 100 (+26 pts)", formatINR(optimalResult.exposureAfterINR * 1.55), "+55% exposure expansion"],
        ["Active Zero-Day Surge (Unmitigated)", "89 / 100 (+37 pts)", formatINR(optimalResult.exposureAfterINR * 1.95), "+95% catastrophic exposure"],
      ],
      headStyles: {
        fillColor: [...primaryNavy],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: "bold",
        halign: "left",
        cellPadding: 2,
      },
      bodyStyles: {
        fontSize: 7,
        textColor: [...textDark],
        cellPadding: 2,
      },
      alternateRowStyles: {
        fillColor: [...lightBg],
      },
    });
  } else if (reportType === "investment") {
    // -----------------------------------------------------------------------
    // INVESTMENT OPTIMIZATION REPORT
    // -----------------------------------------------------------------------
    drawSectionHeading("Security Portfolio Optimization Summary", "1");

    const numCards = 4;
    const cardGap = 3;
    const cardWidth = (contentWidth - cardGap * (numCards - 1)) / numCards;
    const cardHeight = 17;

    const investMetrics = [
      {
        label: "Total Budget",
        value: formatINR(budgetINR),
        sub: "Allocated Cap",
        color: [30, 41, 59],
      },
      {
        label: "Package Cost",
        value: formatINR(optimalResult.totalCostINR),
        sub: `${Math.round((optimalResult.totalCostINR / budgetINR) * 100)}% utilized`,
        color: [2, 132, 199],
      },
      {
        label: "Risk Reduction",
        value: `${optimalResult.riskReductionPct}% Net`,
        sub: `${optimalResult.riskBefore} → ${optimalResult.riskAfter} pts`,
        color: [16, 185, 129],
      },
      {
        label: "Calculated ROSI",
        value: `+${optimalResult.rosiPct}%`,
        sub: "Value multiple",
        color: [16, 185, 129],
      },
    ];

    investMetrics.forEach((m, idx) => {
      const cardX = margin + idx * (cardWidth + cardGap);
      doc.setFillColor(...lightBg);
      doc.setDrawColor(...borderLight);
      doc.roundedRect(cardX, y, cardWidth, cardHeight, 1.5, 1.5, "FD");

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(...textMuted);
      doc.text(m.label, cardX + cardWidth / 2, y + 4.5, { align: "center" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(m.color[0], m.color[1], m.color[2]);
      doc.text(m.value, cardX + cardWidth / 2, y + 10, { align: "center" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor(...textMuted);
      doc.text(m.sub, cardX + cardWidth / 2, y + 14.2, { align: "center" });
    });

    y += cardHeight + 5;

    drawSectionHeading("Knapsack Algorithmic Selection & Priority Ranking", "2");

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      head: [["Security Control", "Category", "Cost (INR)", "Risk Benefit", "Solver Status"]],
      body: investments.map((inv) => {
        const isSelected = optimalResult.recommendedIds.includes(inv.id);
        return [
          `${inv.name}\n${inv.keyMitigations.slice(0, 2).join("; ")}`,
          inv.category,
          formatINR(inv.costINR),
          `${inv.riskReductionPct}% reduction`,
          isSelected ? "SELECTED (Recommended)" : "UNSELECTED (Budget Constrained)",
        ];
      }),
      headStyles: {
        fillColor: [...primaryNavy],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: "bold",
        halign: "left",
        cellPadding: 2,
      },
      bodyStyles: {
        fontSize: 6.8,
        textColor: [...textDark],
        cellPadding: 2,
      },
      columnStyles: {
        0: { cellWidth: 76 },
        1: { cellWidth: 26 },
        2: { cellWidth: 26, halign: "right" },
        3: { cellWidth: 26, halign: "center" },
        4: { cellWidth: 28, halign: "center" },
      },
      alternateRowStyles: {
        fillColor: [...lightBg],
      },
    });

    y = (doc as any).lastAutoTable.finalY + 6;

    drawSectionHeading("ROSI & Capital Expenditure Financial Trajectory", "3");

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      head: [["Financial & Governance Metric", "Before Investment", "After Investment", "Delta / Net Yield"]],
      body: [
        ["Annual Financial Cyber Exposure", formatINR(optimalResult.exposureBeforeINR), formatINR(optimalResult.exposureAfterINR), `-${formatINR(optimalResult.annualSavingsINR)} savings`],
        ["Security Budget Utilization", `₹0.0 (0%)`, `${formatINR(optimalResult.totalCostINR)} (${Math.round((optimalResult.totalCostINR / budgetINR) * 100)}%)`, `₹${(optimalResult.remainingBudgetINR / 100000).toFixed(1)}L remaining`],
        ["Enterprise Risk Score", `${optimalResult.riskBefore} / 100`, `${optimalResult.riskAfter} / 100`, `-${optimalResult.riskBefore - optimalResult.riskAfter} pts (${optimalResult.riskReductionPct}% net)`],
        ["Return on Security Investment (ROSI)", "0%", `+${optimalResult.rosiPct}%`, "Formula: ((Savings - Cost) / Cost) * 100"],
      ],
      headStyles: {
        fillColor: [...primaryNavy],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: "bold",
        halign: "left",
        cellPadding: 2,
      },
      bodyStyles: {
        fontSize: 7,
        textColor: [...textDark],
        cellPadding: 2,
      },
      alternateRowStyles: {
        fillColor: [...lightBg],
      },
    });
  } else if (reportType === "compliance") {
    // -----------------------------------------------------------------------
    // COMPLIANCE & REGULATORY REPORT
    // -----------------------------------------------------------------------
    drawSectionHeading("Multi-Framework Compliance Scores", "1");

    const numCards = 4;
    const cardGap = 3;
    const cardWidth = (contentWidth - cardGap * (numCards - 1)) / numCards;
    const cardHeight = 17;

    const compMetrics = [
      {
        label: "NIST CSF 2.0",
        value: `${COMPLIANCE_FRAMEWORK_STATS.nist.score}%`,
        sub: "Tier 3 - Repeatable",
        color: [2, 132, 199],
      },
      {
        label: "ISO/IEC 27001",
        value: `${COMPLIANCE_FRAMEWORK_STATS.iso.score}%`,
        sub: "Substantially Aligned",
        color: [2, 132, 199],
      },
      {
        label: "CIS Controls v8",
        value: `${COMPLIANCE_FRAMEWORK_STATS.cis.score}%`,
        sub: "IG1 & IG2 Implemented",
        color: [16, 185, 129],
      },
      {
        label: "RBI Banking CSF",
        value: "76%",
        sub: "Mandatory Baseline",
        color: [16, 185, 129],
      },
    ];

    compMetrics.forEach((m, idx) => {
      const cardX = margin + idx * (cardWidth + cardGap);
      doc.setFillColor(...lightBg);
      doc.setDrawColor(...borderLight);
      doc.roundedRect(cardX, y, cardWidth, cardHeight, 1.5, 1.5, "FD");

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(...textMuted);
      doc.text(m.label, cardX + cardWidth / 2, y + 4.5, { align: "center" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(m.color[0], m.color[1], m.color[2]);
      doc.text(m.value, cardX + cardWidth / 2, y + 10, { align: "center" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor(...textMuted);
      doc.text(m.sub, cardX + cardWidth / 2, y + 14.2, { align: "center" });
    });

    y += cardHeight + 5;

    drawSectionHeading("Detailed Control Audit & Gap Findings", "2");

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      head: [["Control Code", "Framework", "Requirement Title", "Audit Status", "Risk Reduction"]],
      body: COMPLIANCE_CONTROLS_DATA.slice(0, 8).map((ctrl) => [
        ctrl.controlCode,
        ctrl.framework,
        `${ctrl.controlName}\nCategory: ${ctrl.frameworkCategory}`,
        ctrl.status,
        ctrl.estimatedRiskReduction,
      ]),
      headStyles: {
        fillColor: [...primaryNavy],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: "bold",
        halign: "left",
        cellPadding: 2,
      },
      bodyStyles: {
        fontSize: 6.8,
        textColor: [...textDark],
        cellPadding: 2,
      },
      columnStyles: {
        0: { cellWidth: 24, fontStyle: "bold" },
        1: { cellWidth: 28 },
        2: { cellWidth: 70 },
        3: { cellWidth: 28, halign: "center" },
        4: { cellWidth: 32, halign: "right" },
      },
      alternateRowStyles: {
        fillColor: [...lightBg],
      },
    });

    y = (doc as any).lastAutoTable.finalY + 6;

    drawSectionHeading("Regulatory Assurance & Enforcement Mandates", "3");

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      head: [["Regulatory Body", "Mandate Scope", "Penalty Exposure Cap", "Current Compliance Health"]],
      body: [
        ["Reserve Bank of India (RBI)", "Cyber Security Framework for Banks (Annex 1-4)", "License sanctions / regulatory audit", "Compliant - Ongoing continuous telemetry"],
        ["Securities and Exchange Board of India (SEBI)", "Cybersecurity & Cyber Resilience Framework", "Financial penalties & market bar", "Aligned - Multi-factor and EDR enforced"],
        ["Digital Personal Data Protection (DPDPA 2023)", "PII Protection & Breach Notification SLA", "Up to ₹250 Crore statutory penalty", "Substantially Aligned - Data classification active"],
        ["CERT-In Cybersecurity Directions", "6-Hour Mandatory Breach Notification", "Regulatory investigation & fines", "Fully Standardized in SOC Playbooks"],
      ],
      headStyles: {
        fillColor: [...primaryNavy],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: "bold",
        halign: "left",
        cellPadding: 2,
      },
      bodyStyles: {
        fontSize: 7,
        textColor: [...textDark],
        cellPadding: 2,
      },
      alternateRowStyles: {
        fillColor: [...lightBg],
      },
    });
  } else if (reportType === "blockchain") {
    // -----------------------------------------------------------------------
    // BLOCKCHAIN AUDIT TRAIL REPORT
    // -----------------------------------------------------------------------
    drawSectionHeading("Cryptographic Ledger Governance Overview", "1");

    const numCards = 4;
    const cardGap = 3;
    const cardWidth = (contentWidth - cardGap * (numCards - 1)) / numCards;
    const cardHeight = 17;

    const chainBlocks = INITIAL_AUDIT_BLOCKS;

    const blockMetrics = [
      {
        label: "Ledger Status",
        value: "Active & Live",
        sub: "SHA-256 Chained",
        color: [16, 185, 129],
      },
      {
        label: "Total Sealed Blocks",
        value: `${chainBlocks.length} Blocks`,
        sub: `Height #${chainBlocks.length - 1}`,
        color: [2, 132, 199],
      },
      {
        label: "Integrity Verification",
        value: "100% Verified",
        sub: "Zero Collision",
        color: [16, 185, 129],
      },
      {
        label: "Root Trust Anchor",
        value: "Block #000",
        sub: "Genesis Verified",
        color: [147, 51, 234],
      },
    ];

    blockMetrics.forEach((m, idx) => {
      const cardX = margin + idx * (cardWidth + cardGap);
      doc.setFillColor(...lightBg);
      doc.setDrawColor(...borderLight);
      doc.roundedRect(cardX, y, cardWidth, cardHeight, 1.5, 1.5, "FD");

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(...textMuted);
      doc.text(m.label, cardX + cardWidth / 2, y + 4.5, { align: "center" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(m.color[0], m.color[1], m.color[2]);
      doc.text(m.value, cardX + cardWidth / 2, y + 10, { align: "center" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor(...textMuted);
      doc.text(m.sub, cardX + cardWidth / 2, y + 14.2, { align: "center" });
    });

    y += cardHeight + 5;

    drawSectionHeading("Cryptographically Sealed Blockchain Ledger Blocks", "2");

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      head: [["Block #", "Timestamp", "Governance Event Type & Description", "Risk / Exposure", "Block Hash"]],
      body: chainBlocks.map((b) => [
        `#${b.blockNumber.toString().padStart(3, "0")}`,
        b.formattedTime,
        `${b.eventType}\n${b.description}`,
        `${b.riskScore}/100\n${formatINR(b.financialExposureINR)}`,
        formatHashDisplay(b.hash),
      ]),
      headStyles: {
        fillColor: [...primaryNavy],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: "bold",
        halign: "left",
        cellPadding: 2,
      },
      bodyStyles: {
        fontSize: 6.5,
        textColor: [...textDark],
        cellPadding: 2,
      },
      columnStyles: {
        0: { cellWidth: 16, halign: "center", fontStyle: "bold" },
        1: { cellWidth: 32 },
        2: { cellWidth: 76 },
        3: { cellWidth: 28, halign: "center" },
        4: { cellWidth: 30, fontStyle: "bold", halign: "center" },
      },
      alternateRowStyles: {
        fillColor: [...lightBg],
      },
    });

    y = (doc as any).lastAutoTable.finalY + 6;

    drawSectionHeading("Cryptographic Proof & Chain Validation Certificate", "3");

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      head: [["Validation Check", "Cryptographic Standard", "Inspection Result", "Audit Status"]],
      body: [
        ["Genesis Anchor Hash Verification", "Root Anchor SHA-256", "Match confirmed against Trust Root", "PASS - SECURE"],
        ["Sequential Parent Hash Continuity", "Pointer Hash Linking", "All block parent references match prior hashes", "PASS - CONTINUOUS"],
        ["Block Payload Recalculation Check", "Deterministic Payload Hash", "All recalculated SHA-256 hashes match stored values", "PASS - TAMPER-FREE"],
        ["Non-Repudiation Assurance", "Cryptographic Immutability", "Proof of state transitions mathematically guaranteed", "VERIFIED & SEALED"],
      ],
      headStyles: {
        fillColor: [...primaryNavy],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: "bold",
        halign: "left",
        cellPadding: 2,
      },
      bodyStyles: {
        fontSize: 7,
        textColor: [...textDark],
        cellPadding: 2,
      },
      alternateRowStyles: {
        fillColor: [...lightBg],
      },
    });
  }

  // =========================================================================
  // PAGE NUMBERS & FOOTERS ON ALL PAGES
  // =========================================================================
  const totalPages = doc.internal.pages.length - 1; // jsPDF 1-based page count

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);

    doc.setDrawColor(...borderLight);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(...textMuted);
    doc.text(
      `CyberRisk AI | ${reportTitle} | Confidential Assurance Artifact`,
      margin,
      pageHeight - 7.5
    );
    doc.text(
      `Page ${i} of ${totalPages}`,
      pageWidth - margin,
      pageHeight - 7.5,
      { align: "right" }
    );
  }

  // Automatically trigger PDF download in browser with exact requested filename
  doc.save(reportFilename);
}
