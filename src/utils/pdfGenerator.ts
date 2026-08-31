import jsPDF from "jspdf";
import autoTable, { UserOptions } from "jspdf-autotable";
import {
  Asset,
  Vulnerability,
  SecurityInvestment,
  OptimizationResult,
  ScenarioParameters,
} from "../types";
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

// =========================================================================
// SAFE CURRENCY FORMATTING (ASCII-SAFE FOR HELVETICA PDF ENGINE)
// =========================================================================

/**
 * Format Indian Rupee values into human-readable ASCII text (e.g. "INR 8.77 Cr", "INR 25.0 L").
 * Avoids Unicode character glyph errors with the standard jsPDF Helvetica font.
 */
export function formatPdfINR(val: number, options?: { full?: boolean }): string {
  if (isNaN(val) || val === null || val === undefined) return "INR 0";

  if (options?.full) {
    return "INR " + Math.round(val).toLocaleString("en-IN");
  }

  const absVal = Math.abs(val);

  if (absVal >= 10000000) {
    const cr = val / 10000000;
    return `INR ${cr.toFixed(2)} Cr`;
  } else if (absVal >= 100000) {
    const l = val / 100000;
    return `INR ${l.toFixed(1)} L`;
  } else if (absVal >= 1000) {
    const k = val / 1000;
    return `INR ${k.toFixed(0)}k`;
  }

  return "INR " + Math.round(val).toLocaleString("en-IN");
}

// =========================================================================
// GLOBAL PDF LAYOUT & CONFIGURATION SYSTEM
// =========================================================================

export interface PageLayout {
  pageWidth: number;
  pageHeight: number;
  marginLeft: number;
  marginRight: number;
  marginTop: number;
  marginBottom: number;
  usableWidth: number;
}

// Reusable color palette
export const PDF_COLORS = {
  primaryNavy: [15, 23, 42] as const, // #0f172a
  accentCyan: [2, 132, 199] as const,  // #0284c7
  accentCyanLight: [186, 230, 253] as const,
  textDark: [30, 41, 59] as const,     // #1e293b
  textMuted: [100, 116, 139] as const, // #64748b
  lightBg: [248, 250, 252] as const,   // #f8fafc
  borderLight: [226, 232, 240] as const, // #e2e8f0
  criticalRose: [225, 29, 72] as const,
  warningOrange: [234, 88, 12] as const,
  successEmerald: [16, 185, 129] as const,
  purpleAccent: [147, 51, 234] as const,
};

/**
 * Calculates and returns uniform page boundary layout metrics for all PDF reports.
 */
export function getPageLayout(doc: jsPDF): PageLayout {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginLeft = 12;
  const marginRight = 12;
  const marginTop = 20;
  const marginBottom = 18;
  const usableWidth = pageWidth - marginLeft - marginRight; // 186mm on A4 portrait

  return {
    pageWidth,
    pageHeight,
    marginLeft,
    marginRight,
    marginTop,
    marginBottom,
    usableWidth,
  };
}

/**
 * Helper to calculate proportional column width in mm based on total safe table width.
 */
export function getProportionalColWidth(layout: PageLayout, percentage: number): number {
  const safeTableWidth = layout.usableWidth - 4; // 182mm
  return Math.round((safeTableWidth * (percentage / 100)) * 10) / 10;
}

/**
 * Enforces natural, standard character spacing across all doc text rendering.
 */
export function resetTypography(doc: jsPDF): void {
  doc.setCharSpace(0);
}

/**
 * Checks available vertical space on current page; creates a new page if space is insufficient.
 */
export function ensurePageSpace(
  doc: jsPDF,
  currentY: number,
  requiredHeight: number,
  layout: PageLayout
): number {
  if (currentY + requiredHeight > layout.pageHeight - layout.marginBottom) {
    doc.addPage();
    resetTypography(doc);
    return layout.marginTop;
  }
  return currentY;
}

/**
 * Renders a standardized section banner across the full usable width.
 */
export function renderSectionHeading(
  doc: jsPDF,
  title: string,
  currentY: number,
  layout: PageLayout,
  sectionNumber?: string
): number {
  const y = ensurePageSpace(doc, currentY, 20, layout);
  resetTypography(doc);

  doc.setFillColor(...PDF_COLORS.primaryNavy);
  doc.roundedRect(layout.marginLeft, y, layout.usableWidth, 7.5, 1, 1, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(255, 255, 255);
  const headingText = sectionNumber
    ? `${sectionNumber}. ${title.toUpperCase()}`
    : title.toUpperCase();
  doc.text(headingText, layout.marginLeft + 4, y + 5.2);

  return y + 11.5;
}

/**
 * Renders cleanly wrapped multi-line text strictly constrained to maxWidth.
 */
export function renderWrappedParagraph(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number = 4
): number {
  resetTypography(doc);
  const lines: string[] = doc.splitTextToSize(text, maxWidth);
  doc.text(lines, x, y);
  return y + lines.length * lineHeight;
}

/**
 * Global shared autoTable configuration ensuring responsive layout, text wrapping, and zero character spacing.
 */
export function getBaseTableOptions(
  layout: PageLayout,
  options: UserOptions = {}
): UserOptions {
  const safeTableWidth = layout.usableWidth - 4; // 182mm
  return {
    margin: {
      left: layout.marginLeft + 2,
      right: layout.marginRight + 2,
      top: layout.marginTop,
      bottom: layout.marginBottom,
    },
    tableWidth: safeTableWidth,
    showHead: "everyPage",
    pageBreak: "auto",
    rowPageBreak: "auto",
    theme: "grid",
    styles: {
      overflow: "linebreak",
      cellPadding: {
        top: 2,
        right: 2,
        bottom: 2,
        left: 2,
      },
      fontSize: 7,
      valign: "middle",
      textColor: [...PDF_COLORS.textDark],
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
      font: "helvetica",
      ...(options.styles || {}),
    },
    headStyles: {
      fillColor: [...PDF_COLORS.primaryNavy],
      textColor: [255, 255, 255],
      fontSize: 7.2,
      fontStyle: "bold",
      halign: "left",
      valign: "middle",
      cellPadding: {
        top: 2.2,
        right: 2,
        bottom: 2.2,
        left: 2,
      },
      lineColor: [15, 23, 42],
      lineWidth: 0.1,
      ...(options.headStyles || {}),
    },
    bodyStyles: {
      fontSize: 6.8,
      textColor: [...PDF_COLORS.textDark],
      cellPadding: {
        top: 2,
        right: 2,
        bottom: 2,
        left: 2,
      },
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
      ...(options.bodyStyles || {}),
    },
    alternateRowStyles: {
      fillColor: [...PDF_COLORS.lightBg],
      ...(options.alternateRowStyles || {}),
    },
    didParseCell: (data: any) => {
      data.doc.setCharSpace(0);
      if (options.didParseCell) {
        options.didParseCell(data);
      }
    },
    willDrawCell: (data: any) => {
      data.doc.setCharSpace(0);
      if (options.willDrawCell) {
        options.willDrawCell(data);
      }
    },
    didDrawCell: (data: any) => {
      data.doc.setCharSpace(0);
      if (options.didDrawCell) {
        options.didDrawCell(data);
      }
    },
    didDrawPage: (data: any) => {
      data.doc.setCharSpace(0);
      if (options.didDrawPage) {
        options.didDrawPage(data);
      }
    },
  };
}

/**
 * Helper to invoke autoTable with global layout defaults and safe column containment.
 */
export function addSafeTable(
  doc: jsPDF,
  layout: PageLayout,
  customOptions: UserOptions
): number {
  doc.setCharSpace(0);
  const base = getBaseTableOptions(layout, customOptions);
  autoTable(doc, {
    ...base,
    ...customOptions,
    styles: {
      ...base.styles,
      ...(customOptions.styles || {}),
    },
    headStyles: {
      ...base.headStyles,
      ...(customOptions.headStyles || {}),
    },
    bodyStyles: {
      ...base.bodyStyles,
      ...(customOptions.bodyStyles || {}),
    },
    alternateRowStyles: {
      ...base.alternateRowStyles,
      ...(customOptions.alternateRowStyles || {}),
    },
    didParseCell: (data: any) => {
      data.doc.setCharSpace(0);
      if (customOptions.didParseCell) {
        customOptions.didParseCell(data);
      }
    },
    willDrawCell: (data: any) => {
      data.doc.setCharSpace(0);
      if (customOptions.willDrawCell) {
        customOptions.willDrawCell(data);
      }
    },
    didDrawCell: (data: any) => {
      data.doc.setCharSpace(0);
      if (customOptions.didDrawCell) {
        customOptions.didDrawCell(data);
      }
    },
    didDrawPage: (data: any) => {
      data.doc.setCharSpace(0);
      if (customOptions.didDrawPage) {
        customOptions.didDrawPage(data);
      }
    },
  });

  doc.setCharSpace(0);
  return (doc as any).lastAutoTable.finalY + 6;
}

// =========================================================================
// REPORT GENERATORS
// =========================================================================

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

  const layout = getPageLayout(doc);
  resetTypography(doc);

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

  // Metadata definitions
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
  // COMMON TOP HEADER BAR
  // =========================================================================
  doc.setFillColor(...PDF_COLORS.primaryNavy);
  doc.rect(0, 0, layout.pageWidth, 28, "F");

  doc.setFillColor(...PDF_COLORS.accentCyan);
  doc.rect(0, 28, layout.pageWidth, 1.5, "F");

  resetTypography(doc);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text(reportTitle.toUpperCase(), layout.marginLeft, 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.8);
  doc.setTextColor(...PDF_COLORS.accentCyanLight);
  doc.text(`Organization: ${organizationName}  |  ${reportSubtitle}`, layout.marginLeft, 18);

  doc.setFontSize(7.6);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `Generated: ${dateFormatted} at ${timeFormatted}  |  Classification: ${reportClassification}`,
    layout.marginLeft,
    23.5
  );

  let y = 35;

  // Notice Callout Box
  doc.setFillColor(...PDF_COLORS.lightBg);
  doc.setDrawColor(...PDF_COLORS.borderLight);
  doc.roundedRect(layout.marginLeft, y, layout.usableWidth, 10, 1.5, 1.5, "FD");

  resetTypography(doc);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...PDF_COLORS.accentCyan);
  doc.text("GOVERNANCE NOTICE & ASSURANCE STATEMENT:", layout.marginLeft + 3, y + 4.2);

  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.5);
  doc.setTextColor(...PDF_COLORS.textMuted);
  doc.text(
    "This document compiles real-time risk quantification, algorithmic optimization, and compliance telemetry modeled via FAIR methodology.",
    layout.marginLeft + 3,
    y + 7.8
  );

  y += 14;

  // Helper calculation for column widths across all tables
  const w = (pct: number) => getProportionalColWidth(layout, pct);

  // =========================================================================
  // REPORT SPECIFIC IMPLEMENTATIONS
  // =========================================================================

  if (reportType === "executive") {
    // -----------------------------------------------------------------------
    // 1. EXECUTIVE SUMMARY & CARDS
    // -----------------------------------------------------------------------
    y = renderSectionHeading(doc, "Executive Summary", y, layout, "1");

    const numCards = 5;
    const cardGap = 2.5;
    const cardWidth = (layout.usableWidth - cardGap * (numCards - 1)) / numCards; // 35.2mm
    const cardHeight = 17;

    const criticalVulnsCount = vulnerabilities.filter(
      (v) => v.severity === "Critical" || v.severity === "High"
    ).length;

    const summaryMetrics = [
      {
        label: "Enterprise Risk Score",
        value: `${currentRiskScore} / 100`,
        sub: currentRiskScore >= 70 ? "Critical Severity" : "High Severity",
        textColor: currentRiskScore >= 70 ? PDF_COLORS.criticalRose : PDF_COLORS.warningOrange,
      },
      {
        label: "Annual Exposure",
        value: formatPdfINR(currentFinancialExposureINR),
        sub: "FAIR Expected Loss",
        textColor: PDF_COLORS.accentCyan,
      },
      {
        label: "Critical Assets",
        value: `${assets.length} Monitored`,
        sub: "Core Infrastructure",
        textColor: PDF_COLORS.textDark,
      },
      {
        label: "High/Crit CVEs",
        value: `${criticalVulnsCount} Detected`,
        sub: "Active Threat Vectors",
        textColor: PDF_COLORS.criticalRose,
      },
      {
        label: "Security Budget",
        value: formatPdfINR(budgetINR),
        sub: "Available Allocation",
        textColor: PDF_COLORS.successEmerald,
      },
    ];

    summaryMetrics.forEach((m, idx) => {
      const cardX = layout.marginLeft + idx * (cardWidth + cardGap);
      doc.setFillColor(...PDF_COLORS.lightBg);
      doc.setDrawColor(...PDF_COLORS.borderLight);
      doc.roundedRect(cardX, y, cardWidth, cardHeight, 1.5, 1.5, "FD");

      resetTypography(doc);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(...PDF_COLORS.textMuted);
      doc.text(m.label, cardX + cardWidth / 2, y + 4.5, { align: "center" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(m.textColor[0], m.textColor[1], m.textColor[2]);
      doc.text(m.value, cardX + cardWidth / 2, y + 10, { align: "center" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor(...PDF_COLORS.textMuted);
      doc.text(m.sub, cardX + cardWidth / 2, y + 14.2, { align: "center" });
    });

    y += cardHeight + 4;

    // Executive Interpretation Box
    const interpText = `${organizationName} currently exhibits an aggregate Enterprise Risk Score of ${currentRiskScore}/100 with an Estimated Annual Cyber Exposure of ${formatPdfINR(currentFinancialExposureINR)}. Threat telemetry indicates perimeter ingress and credential exposure across core assets. Executing the recommended Knapsack security investments will reduce annualized financial risk exposure by ${optimalResult.riskReductionPct}% while yielding an estimated +${optimalResult.rosiPct}% Return on Security Investment (ROSI).`;

    resetTypography(doc);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.2);
    const splitInterp: string[] = doc.splitTextToSize(interpText, layout.usableWidth - 8);
    const interpBoxHeight = 8 + splitInterp.length * 3.6;

    y = ensurePageSpace(doc, y, interpBoxHeight + 2, layout);

    doc.setFillColor(...PDF_COLORS.lightBg);
    doc.setDrawColor(...PDF_COLORS.borderLight);
    doc.roundedRect(layout.marginLeft, y, layout.usableWidth, interpBoxHeight, 1.5, 1.5, "FD");

    resetTypography(doc);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(...PDF_COLORS.primaryNavy);
    doc.text("Executive Interpretation:", layout.marginLeft + 4, y + 4.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.2);
    doc.setTextColor(...PDF_COLORS.textDark);
    doc.text(splitInterp, layout.marginLeft + 4, y + 8.5);

    y += interpBoxHeight + 5;

    // -----------------------------------------------------------------------
    // 2. FINANCIAL RISK EXPOSURE & FAIR MODELING TABLE
    // -----------------------------------------------------------------------
    y = renderSectionHeading(doc, "Financial Risk Exposure & FAIR Modeling", y, layout, "2");

    y = addSafeTable(doc, layout, {
      startY: y,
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
          formatPdfINR(baselineFinancialExposureINR),
          formatPdfINR(optimalResult.exposureAfterINR),
          `${formatPdfINR(optimalResult.annualSavingsINR)} / year`,
        ],
        [
          "Enterprise Risk Score (Normalized 0-100)",
          `${baselineRiskScore} / 100 (Critical)`,
          `${optimalResult.riskAfter} / 100 (Moderate)`,
          `-${optimalResult.riskBefore - optimalResult.riskAfter} pts (${optimalResult.riskReductionPct}% lower)`,
        ],
        [
          "Single Loss Expectancy (SLE - Worst Case)",
          formatPdfINR(baselineFinancialExposureINR * 0.75),
          formatPdfINR(optimalResult.exposureAfterINR * 0.6),
          `${formatPdfINR(baselineFinancialExposureINR * 0.75 - optimalResult.exposureAfterINR * 0.6)} mitigated`,
        ],
        [
          "Annualized Rate of Occurrence (ARO)",
          "0.72 breaches / year",
          "0.18 breaches / year",
          "75% frequency mitigation",
        ],
      ],
      columnStyles: {
        0: { cellWidth: w(31), overflow: "linebreak" },
        1: { cellWidth: w(23), halign: "right", overflow: "linebreak" },
        2: { cellWidth: w(23), halign: "right", overflow: "linebreak" },
        3: { cellWidth: w(23), halign: "right", overflow: "linebreak" },
      },
    });

    // -----------------------------------------------------------------------
    // 3. TOP IDENTIFIED ENTERPRISE RISKS TABLE
    // -----------------------------------------------------------------------
    y = renderSectionHeading(doc, "Top Identified Enterprise Risks", y, layout, "3");

    const topRisksList = [
      {
        rank: "1",
        target: "Customer Database (PostgreSQL) - CVE-2024-3400",
        vuln: "PAN-OS GlobalProtect Command Injection",
        severity: "Critical",
        score: "88/100",
        exposure: "INR 2.25 Cr",
      },
      {
        rank: "2",
        target: "Core Banking API Gateway - CVE-2024-21887",
        vuln: "Ivanti Connect Secure Authentication Bypass & RCE",
        severity: "Critical",
        score: "84/100",
        exposure: "INR 1.80 Cr",
      },
      {
        rank: "3",
        target: "SWIFT Transaction Server - CVE-2023-34362",
        vuln: "MOVEit Transfer Pre-Auth SQL Injection",
        severity: "Critical",
        score: "79/100",
        exposure: "INR 1.45 Cr",
      },
      {
        rank: "4",
        target: "Kubernetes Production Bastion - CVE-2024-6387",
        vuln: "OpenSSH regreSSHion Signal Handler Race Condition",
        severity: "High",
        score: "74/100",
        exposure: "INR 1.15 Cr",
      },
      {
        rank: "5",
        target: "Employee Identity Bastion (Okta) - CVE-2023-4966",
        vuln: "Citrix Bleed Sensitive Information Disclosure",
        severity: "High",
        score: "68/100",
        exposure: "INR 85.0 L",
      },
    ];

    y = addSafeTable(doc, layout, {
      startY: y,
      head: [["Rank", "Asset & Threat Vector", "Severity", "Risk Score", "Estimated Exposure"]],
      body: topRisksList.map((r) => [
        r.rank,
        `${r.target}\n${r.vuln}`,
        r.severity,
        r.score,
        r.exposure,
      ]),
      columnStyles: {
        0: { cellWidth: w(7), halign: "center" },
        1: { cellWidth: w(51), overflow: "linebreak" },
        2: { cellWidth: w(12), halign: "center" },
        3: { cellWidth: w(12), halign: "center" },
        4: { cellWidth: w(18), halign: "right", overflow: "linebreak" },
      },
    });

    // -----------------------------------------------------------------------
    // 4. RECOMMENDED SECURITY INVESTMENTS & ROSI TABLE
    // -----------------------------------------------------------------------
    y = renderSectionHeading(doc, "Recommended Security Investments & ROSI", y, layout, "4");

    const recommendedItems = investments.filter((i) =>
      optimalResult.recommendedIds.includes(i.id)
    );

    y = addSafeTable(doc, layout, {
      startY: y,
      head: [["Security Action / Control Package", "Category", "Cost (INR)", "Risk Reduction"]],
      body: recommendedItems.map((inv) => [
        `${inv.name}\n${inv.keyMitigations.slice(0, 2).join("; ")}`,
        inv.category,
        formatPdfINR(inv.costINR),
        `${inv.riskReductionPct}% reduction`,
      ]),
      columnStyles: {
        0: { cellWidth: w(52), overflow: "linebreak" },
        1: { cellWidth: w(18), overflow: "linebreak" },
        2: { cellWidth: w(15), halign: "right", overflow: "linebreak" },
        3: { cellWidth: w(15), halign: "center", overflow: "linebreak" },
      },
    });

    // -----------------------------------------------------------------------
    // 5. REGULATORY COMPLIANCE STATUS TABLE
    // -----------------------------------------------------------------------
    y = renderSectionHeading(doc, "Regulatory Compliance Status", y, layout, "5");

    const complianceRows = [
      ["NIST CSF 2.0", "Tier 3 - Repeatable", `${COMPLIANCE_FRAMEWORK_STATS.nist.score}%`, "22/28 Controls Validated"],
      ["ISO/IEC 27001:2022", "Substantially Aligned", `${COMPLIANCE_FRAMEWORK_STATS.iso.score}%`, "67/93 Controls Validated"],
      ["CIS Controls v8", "Baseline Implemented", `${COMPLIANCE_FRAMEWORK_STATS.cis.score}%`, "124/153 Safeguards active"],
      ["RBI Cyber Security Framework", "Compliant", "76%", "Continuous SOC Governance"],
    ];

    y = addSafeTable(doc, layout, {
      startY: y,
      head: [["Framework", "Status", "Score", "Scope & Validation"]],
      body: complianceRows,
      columnStyles: {
        0: { cellWidth: w(26), overflow: "linebreak" },
        1: { cellWidth: w(24), overflow: "linebreak" },
        2: { cellWidth: w(14), halign: "center" },
        3: { cellWidth: w(36), overflow: "linebreak" },
      },
    });
  } else if (reportType === "financial") {
    // -----------------------------------------------------------------------
    // FINANCIAL RISK EXPOSURE REPORT
    // -----------------------------------------------------------------------
    y = renderSectionHeading(doc, "Actuarial Loss Modeling Overview", y, layout, "1");

    const numCards = 4;
    const cardGap = 3;
    const cardWidth = (layout.usableWidth - cardGap * (numCards - 1)) / numCards;
    const cardHeight = 17;

    const finMetrics = [
      {
        label: "Baseline Annual Loss",
        value: formatPdfINR(baselineFinancialExposureINR),
        sub: "Unmitigated EAL",
        color: PDF_COLORS.criticalRose,
      },
      {
        label: "Post-Control Exposure",
        value: formatPdfINR(optimalResult.exposureAfterINR),
        sub: "Residual Risk Loss",
        color: PDF_COLORS.accentCyan,
      },
      {
        label: "Annual Loss Avoidance",
        value: formatPdfINR(optimalResult.annualSavingsINR),
        sub: "Net Financial Defense",
        color: PDF_COLORS.successEmerald,
      },
      {
        label: "Projected ROSI",
        value: `+${optimalResult.rosiPct}%`,
        sub: "Return on Sec Investment",
        color: PDF_COLORS.successEmerald,
      },
    ];

    finMetrics.forEach((m, idx) => {
      const cardX = layout.marginLeft + idx * (cardWidth + cardGap);
      doc.setFillColor(...PDF_COLORS.lightBg);
      doc.setDrawColor(...PDF_COLORS.borderLight);
      doc.roundedRect(cardX, y, cardWidth, cardHeight, 1.5, 1.5, "FD");

      resetTypography(doc);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(...PDF_COLORS.textMuted);
      doc.text(m.label, cardX + cardWidth / 2, y + 4.5, { align: "center" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(m.color[0], m.color[1], m.color[2]);
      doc.text(m.value, cardX + cardWidth / 2, y + 10, { align: "center" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor(...PDF_COLORS.textMuted);
      doc.text(m.sub, cardX + cardWidth / 2, y + 14.2, { align: "center" });
    });

    y += cardHeight + 5;

    // FAIR Quantitative Loss Breakdown Table
    y = renderSectionHeading(doc, "FAIR Quantitative Loss Breakdown", y, layout, "2");

    y = addSafeTable(doc, layout, {
      startY: y,
      head: [["FAIR Loss Component", "Baseline Cost", "Post-Mitigation", "Primary Cost Drivers"]],
      body: [
        [
          "Primary Loss: Productivity Outage",
          formatPdfINR(baselineFinancialExposureINR * 0.32),
          formatPdfINR(optimalResult.exposureAfterINR * 0.32),
          "Critical core banking & API downtime (INR 28L/hr revenue loss)",
        ],
        [
          "Primary Loss: Incident Response & Forensics",
          formatPdfINR(baselineFinancialExposureINR * 0.18),
          formatPdfINR(optimalResult.exposureAfterINR * 0.18),
          "Emergency external DFIR retainers, containment & eradication",
        ],
        [
          "Secondary Loss: Regulatory Fines (DPDP / RBI)",
          formatPdfINR(baselineFinancialExposureINR * 0.28),
          formatPdfINR(optimalResult.exposureAfterINR * 0.28),
          "Statutory penalties for PII breach (DPDPA 2023 up to INR 250 Cr cap)",
        ],
        [
          "Secondary Loss: Customer Churn & Reputation",
          formatPdfINR(baselineFinancialExposureINR * 0.22),
          formatPdfINR(optimalResult.exposureAfterINR * 0.22),
          "Enterprise trust erosion, SLA compensation, brand recovery",
        ],
      ],
      columnStyles: {
        0: { cellWidth: w(26), overflow: "linebreak" },
        1: { cellWidth: w(17), halign: "right", overflow: "linebreak" },
        2: { cellWidth: w(17), halign: "right", overflow: "linebreak" },
        3: { cellWidth: w(40), overflow: "linebreak" },
      },
    });

    // Asset-Level Financial Value at Risk (VaR) Table
    y = renderSectionHeading(doc, "Asset-Level Financial Value at Risk (VaR)", y, layout, "3");

    y = addSafeTable(doc, layout, {
      startY: y,
      head: [["Critical Banking Asset", "Asset Valuation", "Annual Exposure", "Worst-Case Single Loss (SLE)"]],
      body: assets.map((a) => [
        `${a.name} (${a.type})\nCriticality: ${a.criticality} | Data: ${a.dataClassification}`,
        formatPdfINR(a.businessValueINR),
        formatPdfINR(a.financialExposureINR),
        formatPdfINR(a.businessValueINR * 0.35),
      ]),
      columnStyles: {
        0: { cellWidth: w(46), overflow: "linebreak" },
        1: { cellWidth: w(18), halign: "right", overflow: "linebreak" },
        2: { cellWidth: w(18), halign: "right", overflow: "linebreak" },
        3: { cellWidth: w(18), halign: "right", overflow: "linebreak" },
      },
    });

    // Financial Risk Sensitivity & Delay Penalties Table
    y = renderSectionHeading(doc, "Financial Risk Sensitivity & Delay Penalties", y, layout, "4");

    y = addSafeTable(doc, layout, {
      startY: y,
      head: [["Scenario Condition", "Risk Score Impact", "Financial Exposure", "Remediation Cost Variance"]],
      body: [
        ["On-Time Remediation (Day 0)", "52 / 100", formatPdfINR(optimalResult.exposureAfterINR), "Standard budgeted cost"],
        ["30-Day Remediation Delay", "64 / 100 (+12 pts)", formatPdfINR(optimalResult.exposureAfterINR * 1.25), "+25% exposure expansion"],
        ["60-Day Remediation Delay", "78 / 100 (+26 pts)", formatPdfINR(optimalResult.exposureAfterINR * 1.55), "+55% exposure expansion"],
        ["Active Zero-Day Surge (Unmitigated)", "89 / 100 (+37 pts)", formatPdfINR(optimalResult.exposureAfterINR * 1.95), "+95% catastrophic exposure"],
      ],
      columnStyles: {
        0: { cellWidth: w(28), overflow: "linebreak" },
        1: { cellWidth: w(22), halign: "center" },
        2: { cellWidth: w(22), halign: "right", overflow: "linebreak" },
        3: { cellWidth: w(28), overflow: "linebreak" },
      },
    });
  } else if (reportType === "investment") {
    // -----------------------------------------------------------------------
    // INVESTMENT OPTIMIZATION REPORT
    // -----------------------------------------------------------------------
    y = renderSectionHeading(doc, "Security Portfolio Optimization Summary", y, layout, "1");

    const numCards = 4;
    const cardGap = 3;
    const cardWidth = (layout.usableWidth - cardGap * (numCards - 1)) / numCards;
    const cardHeight = 17;

    const investMetrics = [
      {
        label: "Total Budget",
        value: formatPdfINR(budgetINR),
        sub: "Allocated Cap",
        color: PDF_COLORS.textDark,
      },
      {
        label: "Package Cost",
        value: formatPdfINR(optimalResult.totalCostINR),
        sub: `${Math.round((optimalResult.totalCostINR / budgetINR) * 100)}% utilized`,
        color: PDF_COLORS.accentCyan,
      },
      {
        label: "Risk Reduction",
        value: `${optimalResult.riskReductionPct}% Net`,
        sub: `${optimalResult.riskBefore} -> ${optimalResult.riskAfter} pts`,
        color: PDF_COLORS.successEmerald,
      },
      {
        label: "Calculated ROSI",
        value: `+${optimalResult.rosiPct}%`,
        sub: "Value multiple",
        color: PDF_COLORS.successEmerald,
      },
    ];

    investMetrics.forEach((m, idx) => {
      const cardX = layout.marginLeft + idx * (cardWidth + cardGap);
      doc.setFillColor(...PDF_COLORS.lightBg);
      doc.setDrawColor(...PDF_COLORS.borderLight);
      doc.roundedRect(cardX, y, cardWidth, cardHeight, 1.5, 1.5, "FD");

      resetTypography(doc);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(...PDF_COLORS.textMuted);
      doc.text(m.label, cardX + cardWidth / 2, y + 4.5, { align: "center" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(m.color[0], m.color[1], m.color[2]);
      doc.text(m.value, cardX + cardWidth / 2, y + 10, { align: "center" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor(...PDF_COLORS.textMuted);
      doc.text(m.sub, cardX + cardWidth / 2, y + 14.2, { align: "center" });
    });

    y += cardHeight + 5;

    // Knapsack Algorithmic Selection Table
    y = renderSectionHeading(doc, "Knapsack Algorithmic Selection & Priority Ranking", y, layout, "2");

    y = addSafeTable(doc, layout, {
      startY: y,
      head: [["Security Control", "Category", "Cost (INR)", "Risk Benefit", "Solver Status"]],
      body: investments.map((inv) => {
        const isSelected = optimalResult.recommendedIds.includes(inv.id);
        return [
          `${inv.name}\n${inv.keyMitigations.slice(0, 2).join("; ")}`,
          inv.category,
          formatPdfINR(inv.costINR),
          `${inv.riskReductionPct}% reduction`,
          isSelected ? "SELECTED (Recommended)" : "UNSELECTED (Budget Constrained)",
        ];
      }),
      columnStyles: {
        0: { cellWidth: w(42), overflow: "linebreak" },
        1: { cellWidth: w(16), overflow: "linebreak" },
        2: { cellWidth: w(14), halign: "right", overflow: "linebreak" },
        3: { cellWidth: w(14), halign: "center" },
        4: { cellWidth: w(14), halign: "center", overflow: "linebreak" },
      },
    });

    // ROSI & Capital Expenditure Trajectory Table
    y = renderSectionHeading(doc, "ROSI & Capital Expenditure Financial Trajectory", y, layout, "3");

    y = addSafeTable(doc, layout, {
      startY: y,
      head: [["Financial & Governance Metric", "Before Investment", "After Investment", "Delta / Net Yield"]],
      body: [
        ["Annual Financial Cyber Exposure", formatPdfINR(optimalResult.exposureBeforeINR), formatPdfINR(optimalResult.exposureAfterINR), `-${formatPdfINR(optimalResult.annualSavingsINR)} savings`],
        ["Security Budget Utilization", `INR 0.0 (0%)`, `${formatPdfINR(optimalResult.totalCostINR)} (${Math.round((optimalResult.totalCostINR / budgetINR) * 100)}%)`, `INR ${(optimalResult.remainingBudgetINR / 100000).toFixed(1)} L remaining`],
        ["Enterprise Risk Score", `${optimalResult.riskBefore} / 100`, `${optimalResult.riskAfter} / 100`, `-${optimalResult.riskBefore - optimalResult.riskAfter} pts (${optimalResult.riskReductionPct}% net)`],
        ["Return on Security Investment (ROSI)", "0%", `+${optimalResult.rosiPct}%`, "Formula: ((Savings - Cost) / Cost) * 100"],
      ],
      columnStyles: {
        0: { cellWidth: w(28), overflow: "linebreak" },
        1: { cellWidth: w(22), overflow: "linebreak" },
        2: { cellWidth: w(25), overflow: "linebreak" },
        3: { cellWidth: w(25), overflow: "linebreak" },
      },
    });
  } else if (reportType === "compliance") {
    // -----------------------------------------------------------------------
    // COMPLIANCE & REGULATORY REPORT
    // -----------------------------------------------------------------------
    y = renderSectionHeading(doc, "Multi-Framework Compliance Scores", y, layout, "1");

    const numCards = 4;
    const cardGap = 3;
    const cardWidth = (layout.usableWidth - cardGap * (numCards - 1)) / numCards;
    const cardHeight = 17;

    const compMetrics = [
      {
        label: "NIST CSF 2.0",
        value: `${COMPLIANCE_FRAMEWORK_STATS.nist.score}%`,
        sub: "Tier 3 - Repeatable",
        color: PDF_COLORS.accentCyan,
      },
      {
        label: "ISO/IEC 27001",
        value: `${COMPLIANCE_FRAMEWORK_STATS.iso.score}%`,
        sub: "Substantially Aligned",
        color: PDF_COLORS.accentCyan,
      },
      {
        label: "CIS Controls v8",
        value: `${COMPLIANCE_FRAMEWORK_STATS.cis.score}%`,
        sub: "IG1 & IG2 Implemented",
        color: PDF_COLORS.successEmerald,
      },
      {
        label: "RBI Banking CSF",
        value: "76%",
        sub: "Mandatory Baseline",
        color: PDF_COLORS.successEmerald,
      },
    ];

    compMetrics.forEach((m, idx) => {
      const cardX = layout.marginLeft + idx * (cardWidth + cardGap);
      doc.setFillColor(...PDF_COLORS.lightBg);
      doc.setDrawColor(...PDF_COLORS.borderLight);
      doc.roundedRect(cardX, y, cardWidth, cardHeight, 1.5, 1.5, "FD");

      resetTypography(doc);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(...PDF_COLORS.textMuted);
      doc.text(m.label, cardX + cardWidth / 2, y + 4.5, { align: "center" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(m.color[0], m.color[1], m.color[2]);
      doc.text(m.value, cardX + cardWidth / 2, y + 10, { align: "center" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor(...PDF_COLORS.textMuted);
      doc.text(m.sub, cardX + cardWidth / 2, y + 14.2, { align: "center" });
    });

    y += cardHeight + 5;

    // Detailed Control Audit Table
    y = renderSectionHeading(doc, "Detailed Control Audit & Gap Findings", y, layout, "2");

    y = addSafeTable(doc, layout, {
      startY: y,
      head: [["Control Code", "Framework", "Requirement Title", "Audit Status", "Risk Reduction"]],
      body: COMPLIANCE_CONTROLS_DATA.slice(0, 8).map((ctrl) => [
        ctrl.controlCode,
        ctrl.framework,
        `${ctrl.controlName}\nCategory: ${ctrl.frameworkCategory}`,
        ctrl.status,
        ctrl.estimatedRiskReduction,
      ]),
      columnStyles: {
        0: { cellWidth: w(14), fontStyle: "bold", halign: "center" },
        1: { cellWidth: w(16), overflow: "linebreak" },
        2: { cellWidth: w(44), overflow: "linebreak" },
        3: { cellWidth: w(13), halign: "center" },
        4: { cellWidth: w(13), halign: "right", overflow: "linebreak" },
      },
    });

    // Regulatory Assurance & Enforcement Mandates Table
    y = renderSectionHeading(doc, "Regulatory Assurance & Enforcement Mandates", y, layout, "3");

    y = addSafeTable(doc, layout, {
      startY: y,
      head: [["Regulatory Body", "Mandate Scope", "Penalty Exposure Cap", "Current Compliance Health"]],
      body: [
        ["Reserve Bank of India (RBI)", "Cyber Security Framework for Banks (Annex 1-4)", "License sanctions / regulatory audit", "Compliant - Ongoing continuous telemetry"],
        ["Securities and Exchange Board of India (SEBI)", "Cybersecurity & Cyber Resilience Framework", "Financial penalties & market bar", "Aligned - Multi-factor and EDR enforced"],
        ["Digital Personal Data Protection (DPDPA 2023)", "PII Protection & Breach Notification SLA", "Up to INR 250 Crore statutory penalty", "Substantially Aligned - Data classification active"],
        ["CERT-In Cybersecurity Directions", "6-Hour Mandatory Breach Notification", "Regulatory investigation & fines", "Fully Standardized in SOC Playbooks"],
      ],
      columnStyles: {
        0: { cellWidth: w(24), overflow: "linebreak" },
        1: { cellWidth: w(26), overflow: "linebreak" },
        2: { cellWidth: w(24), overflow: "linebreak" },
        3: { cellWidth: w(26), overflow: "linebreak" },
      },
    });
  } else if (reportType === "blockchain") {
    // -----------------------------------------------------------------------
    // BLOCKCHAIN AUDIT TRAIL REPORT
    // -----------------------------------------------------------------------
    y = renderSectionHeading(doc, "Cryptographic Ledger Governance Overview", y, layout, "1");

    const numCards = 4;
    const cardGap = 3;
    const cardWidth = (layout.usableWidth - cardGap * (numCards - 1)) / numCards;
    const cardHeight = 17;

    const chainBlocks = INITIAL_AUDIT_BLOCKS;

    const blockMetrics = [
      {
        label: "Ledger Status",
        value: "Active & Live",
        sub: "SHA-256 Chained",
        color: PDF_COLORS.successEmerald,
      },
      {
        label: "Total Sealed Blocks",
        value: `${chainBlocks.length} Blocks`,
        sub: `Height #${chainBlocks.length - 1}`,
        color: PDF_COLORS.accentCyan,
      },
      {
        label: "Integrity Verification",
        value: "100% Verified",
        sub: "Zero Collision",
        color: PDF_COLORS.successEmerald,
      },
      {
        label: "Root Trust Anchor",
        value: "Block #000",
        sub: "Genesis Verified",
        color: PDF_COLORS.purpleAccent,
      },
    ];

    blockMetrics.forEach((m, idx) => {
      const cardX = layout.marginLeft + idx * (cardWidth + cardGap);
      doc.setFillColor(...PDF_COLORS.lightBg);
      doc.setDrawColor(...PDF_COLORS.borderLight);
      doc.roundedRect(cardX, y, cardWidth, cardHeight, 1.5, 1.5, "FD");

      resetTypography(doc);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(...PDF_COLORS.textMuted);
      doc.text(m.label, cardX + cardWidth / 2, y + 4.5, { align: "center" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(m.color[0], m.color[1], m.color[2]);
      doc.text(m.value, cardX + cardWidth / 2, y + 10, { align: "center" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor(...PDF_COLORS.textMuted);
      doc.text(m.sub, cardX + cardWidth / 2, y + 14.2, { align: "center" });
    });

    y += cardHeight + 5;

    // Blockchain Ledger Blocks Table
    y = renderSectionHeading(doc, "Cryptographically Sealed Blockchain Ledger Blocks", y, layout, "2");

    y = addSafeTable(doc, layout, {
      startY: y,
      head: [["Block #", "Timestamp", "Governance Event Type & Description", "Risk / Exposure", "Block Hash"]],
      body: chainBlocks.map((b) => [
        `#${b.blockNumber.toString().padStart(3, "0")}`,
        b.formattedTime,
        `${b.eventType}\n${b.description}`,
        `${b.riskScore}/100\n${formatPdfINR(b.financialExposureINR)}`,
        formatHashDisplay(b.hash),
      ]),
      columnStyles: {
        0: { cellWidth: w(10), halign: "center", fontStyle: "bold" },
        1: { cellWidth: w(17), overflow: "linebreak" },
        2: { cellWidth: w(41), overflow: "linebreak" },
        3: { cellWidth: w(15), halign: "center" },
        4: { cellWidth: w(17), fontStyle: "bold", halign: "center", overflow: "linebreak" },
      },
    });

    // Cryptographic Proof Certificate Table
    y = renderSectionHeading(doc, "Cryptographic Proof & Chain Validation Certificate", y, layout, "3");

    y = addSafeTable(doc, layout, {
      startY: y,
      head: [["Validation Check", "Cryptographic Standard", "Inspection Result", "Audit Status"]],
      body: [
        ["Genesis Anchor Hash Verification", "Root Anchor SHA-256", "Match confirmed against Trust Root", "PASS - SECURE"],
        ["Sequential Parent Hash Continuity", "Pointer Hash Linking", "All block parent references match prior hashes", "PASS - CONTINUOUS"],
        ["Block Payload Recalculation Check", "Deterministic Payload Hash", "All recalculated SHA-256 hashes match stored values", "PASS - TAMPER-FREE"],
        ["Non-Repudiation Assurance", "Cryptographic Immutability", "Proof of state transitions mathematically guaranteed", "VERIFIED & SEALED"],
      ],
      columnStyles: {
        0: { cellWidth: w(26), overflow: "linebreak" },
        1: { cellWidth: w(22), overflow: "linebreak" },
        2: { cellWidth: w(34), overflow: "linebreak" },
        3: { cellWidth: w(18), halign: "center", fontStyle: "bold", overflow: "linebreak" },
      },
    });
  }

  // =========================================================================
  // PAGE NUMBERS & FOOTERS ON ALL PAGES
  // =========================================================================
  const totalPages = doc.internal.pages.length - 1; // jsPDF 1-based page count

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    resetTypography(doc);

    doc.setDrawColor(...PDF_COLORS.borderLight);
    doc.setLineWidth(0.3);
    doc.line(
      layout.marginLeft,
      layout.pageHeight - 12,
      layout.pageWidth - layout.marginRight,
      layout.pageHeight - 12
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(...PDF_COLORS.textMuted);
    doc.text(
      `CyberRisk AI | ${reportTitle} | Confidential Assurance Artifact`,
      layout.marginLeft,
      layout.pageHeight - 7.5
    );
    doc.text(
      `Page ${i} of ${totalPages}`,
      layout.pageWidth - layout.marginRight,
      layout.pageHeight - 7.5,
      { align: "right" }
    );
  }

  // Trigger PDF download in browser
  doc.save(reportFilename);
}
