import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Asset, Vulnerability, SecurityInvestment, OptimizationResult, ScenarioParameters } from "../types";
import { formatINR } from "./formatters";
import { COMPLIANCE_FRAMEWORK_STATS } from "../data/complianceData";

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
  const secondaryNavy = [30, 41, 59] as const; // #1e293b
  const accentCyan = [2, 132, 199] as const; // #0284c7
  const textDark = [30, 41, 59] as const;
  const textMuted = [100, 116, 139] as const;
  const lightBg = [248, 250, 252] as const;
  const borderLight = [226, 232, 240] as const;

  let y = 16;

  // Helper for section headings
  const drawSectionHeading = (title: string, sectionNumber?: string) => {
    // Check page height overflow
    if (y > pageHeight - 35) {
      doc.addPage();
      y = 20;
    }

    doc.setFillColor(...primaryNavy);
    doc.roundedRect(margin, y, contentWidth, 7.5, 1, 1, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    const headingText = sectionNumber ? `${sectionNumber}. ${title.toUpperCase()}` : title.toUpperCase();
    doc.text(headingText, margin + 4, y + 5.2);

    y += 11;
  };

  // =========================================================================
  // 1. HEADER & EXECUTIVE RISK REPORT TITLE
  // =========================================================================
  // Header background bar
  doc.setFillColor(...primaryNavy);
  doc.rect(0, 0, pageWidth, 28, "F");

  // Accent line
  doc.setFillColor(...accentCyan);
  doc.rect(0, 28, pageWidth, 1.5, "F");

  // Organization & Title text in header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(255, 255, 255);
  doc.text("EXECUTIVE RISK REPORT", margin, 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(186, 230, 253);
  doc.text(`Organization: ${organizationName}  |  Enterprise Cybersecurity Governance`, margin, 18);

  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225);
  doc.text(`Generated: ${dateFormatted} at ${timeFormatted}  |  Classification: CONFIDENTIAL // BOARD DECK`, margin, 23.5);

  y = 35;

  // Disclaimer Callout Box
  doc.setFillColor(...lightBg);
  doc.setDrawColor(...borderLight);
  doc.roundedRect(margin, y, contentWidth, 10, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...accentCyan);
  doc.text("GOVERNANCE NOTICE & DISCLAIMER:", margin + 3, y + 4.2);

  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.5);
  doc.setTextColor(...textMuted);
  doc.text(
    "This report uses synthetic demonstration data and modeled risk estimates based on the FAIR actuarial quantitative framework.",
    margin + 3,
    y + 7.8
  );

  y += 14;

  // =========================================================================
  // 2. EXECUTIVE SUMMARY
  // =========================================================================
  drawSectionHeading("Executive Summary", "1");

  // Summary Metric Boxes Grid (5 cards)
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
  const interpText = `${organizationName} currently exhibits an aggregate Enterprise Risk Score of ${currentRiskScore}/100 with an Estimated Annual Cyber Exposure of ${formatINR(currentFinancialExposureINR)}. Threat telemetry indicates critical perimeter ingress and credential weaknesses across the Customer Database and Core Banking API Gateway. Executing the recommended Knapsack security investments will reduce annualized financial risk exposure by ${optimalResult.riskReductionPct}% while yielding an estimated +${optimalResult.rosiPct}% Return on Security Investment (ROSI).`;

  const splitInterp = doc.splitTextToSize(interpText, contentWidth - 6);
  doc.text(splitInterp, margin + 3, y + 8.5);

  y += 18;

  // =========================================================================
  // 3. FINANCIAL RISK EXPOSURE (FAIR MODEL)
  // =========================================================================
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

  // =========================================================================
  // 4. TOP 10 RISKS TABLE
  // =========================================================================
  drawSectionHeading("Top 10 Identified Enterprise Risks", "3");

  // Compile 10 top risks from vulnerabilities & assets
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
    {
      rank: "6",
      target: "Merchant Payment Ingress - CVE-2024-4577",
      vuln: "PHP-CGI Argument Injection & Remote Execution",
      severity: "High",
      score: "62/100",
      exposure: "₹65.0 L",
    },
    {
      rank: "7",
      target: "Edge Perimeter Firewall Cluster",
      vuln: "Unauthenticated Perimeter Traversal & Port Scan",
      severity: "High",
      score: "58/100",
      exposure: "₹45.0 L",
    },
    {
      rank: "8",
      target: "Enterprise Backup Storage Vault",
      vuln: "Non-Immutable Backup Repository Ransomware Risk",
      severity: "Medium",
      score: "52/100",
      exposure: "₹35.0 L",
    },
    {
      rank: "9",
      target: "Internal Admin Management Bastion",
      vuln: "Absence of Enforced Hardware Token MFA on Bastion",
      severity: "Medium",
      score: "47/100",
      exposure: "₹28.0 L",
    },
    {
      rank: "10",
      target: "Legacy Analytics Data Lake",
      vuln: "Unencrypted At-Rest PII Snapshot Exposure",
      severity: "Medium",
      score: "41/100",
      exposure: "₹20.0 L",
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

  // =========================================================================
  // 5. RECOMMENDED INVESTMENTS TABLE
  // =========================================================================
  drawSectionHeading("Recommended Security Investments (Knapsack Optimization)", "4");

  const recommendedItems = investments.filter((i) =>
    optimalResult.recommendedIds.includes(i.id)
  );

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: "grid",
    head: [["Security Action / Control Package", "Category", "Implementation Cost", "Risk Reduction"]],
    body: recommendedItems.map((inv) => [
      `${inv.name}\n${inv.keyMitigations.slice(0, 2).join("; ")}`,
      inv.category,
      formatINR(inv.costINR),
      `${inv.riskReductionPct}% standalone reduction`,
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

  y = (doc as any).lastAutoTable.finalY + 3;

  // Budget Summary Bar
  doc.setFillColor(...lightBg);
  doc.setDrawColor(...borderLight);
  doc.roundedRect(margin, y, contentWidth, 7, 1, 1, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(...textDark);
  doc.text(`Total Recommended Cost: ${formatINR(optimalResult.totalCostINR)}`, margin + 4, y + 4.8);
  doc.text(`Available Budget: ${formatINR(budgetINR)}`, margin + 68, y + 4.8);
  doc.text(`Remaining Budget: ${formatINR(optimalResult.remainingBudgetINR)}`, margin + 130, y + 4.8);

  y += 12;

  // =========================================================================
  // 6. RISK REDUCTION & ROSI
  // =========================================================================
  drawSectionHeading("Risk Reduction Trajectory & Return on Investment (ROSI)", "5");

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: "grid",
    head: [["Governance Metric", "Pre-Investment Baseline", "Post-Investment Projection", "Net Benefit / ROSI"]],
    body: [
      [
        "Enterprise Risk Score",
        `${optimalResult.riskBefore} / 100`,
        `${optimalResult.riskAfter} / 100`,
        `-${optimalResult.riskBefore - optimalResult.riskAfter} pts (${optimalResult.riskReductionPct}% net reduction)`,
      ],
      [
        "Estimated Annual Cyber Exposure",
        formatINR(optimalResult.exposureBeforeINR),
        formatINR(optimalResult.exposureAfterINR),
        `${formatINR(optimalResult.annualSavingsINR)} annual loss prevented`,
      ],
      [
        "Total Security Investment Cost",
        "₹0.0 (Unmitigated)",
        formatINR(optimalResult.totalCostINR),
        `Fully utilized within ${formatINR(budgetINR)} budget`,
      ],
      [
        "Return on Security Investment (ROSI)",
        "N/A",
        `+${optimalResult.rosiPct}%`,
        `ROSI Formula: ((Savings - Cost) / Cost) * 100`,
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

  // =========================================================================
  // 7. COMPLIANCE SUMMARY TABLE
  // =========================================================================
  drawSectionHeading("Regulatory & Cybersecurity Compliance Alignment", "6");

  const complianceRows = [
    [
      "NIST Cybersecurity Framework 2.0 (NIST CSF)",
      "Implemented (Tier 3 - Repeatable)",
      `${COMPLIANCE_FRAMEWORK_STATS.nist.score}%`,
      "22 / 28 Controls Implemented (Protect & Detect priority)",
    ],
    [
      "ISO/IEC 27001:2022 ISMS Standard",
      "Substantially Aligned",
      `${COMPLIANCE_FRAMEWORK_STATS.iso.score}%`,
      "67 / 93 Annex A Controls Audited & Validated",
    ],
    [
      "CIS Critical Security Controls v8",
      "Baseline Implemented (IG1 / IG2)",
      `${COMPLIANCE_FRAMEWORK_STATS.cis.score}%`,
      "124 / 153 Safeguards active across asset inventory",
    ],
    [
      "RBI Cyber Security Framework for Banks",
      "Compliant (Mandatory Baseline)",
      "76%",
      "Circular on Cyber Security Controls & SOC Governance",
    ],
    [
      "SEBI Cybersecurity & Cyber Resilience Framework",
      "Aligned (Financial Markets)",
      "79%",
      "System Audit, Vulnerability Remediation & Incident SLA",
    ],
  ];

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: "grid",
    head: [["Cybersecurity Framework", "Audit Status", "Compliance Score", "Regulatory Alignment & Scope"]],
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
    columnStyles: {
      0: { cellWidth: 62 },
      1: { cellWidth: 42 },
      2: { cellWidth: 24, halign: "center" },
      3: { cellWidth: 54 },
    },
    alternateRowStyles: {
      fillColor: [...lightBg],
    },
  });

  // =========================================================================
  // PAGE NUMBERS & FOOTERS ON ALL PAGES
  // =========================================================================
  const totalPages = doc.internal.pages.length - 1; // jsPDF 1-based page count

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);

    // Bottom divider line
    doc.setDrawColor(...borderLight);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    // Footer text
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(...textMuted);
    doc.text("CyberRisk AI | Confidential Prototype Report", margin, pageHeight - 7.5);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 7.5, { align: "right" });
  }

  // Automatically trigger PDF download in browser
  doc.save("CyberRisk_AI_Executive_Risk_Report.pdf");
}
