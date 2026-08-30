import { SeverityLevel, CriticalityLevel } from "../types";

/**
 * Format Indian Rupee values into human readable Lakhs (L) and Crores (Cr)
 */
export function formatINR(val: number, options?: { full?: boolean; compact?: boolean }): string {
  if (isNaN(val) || val === null || val === undefined) return "₹0";

  if (options?.full) {
    // Format full Indian number with commas e.g. ₹1,23,45,678
    return "₹" + Math.round(val).toLocaleString("en-IN");
  }

  const absVal = Math.abs(val);

  if (absVal >= 10000000) {
    // Crores (1 Cr = 1,00,00,000)
    const cr = val / 10000000;
    return `₹${cr.toFixed(2)} Cr`;
  } else if (absVal >= 100000) {
    // Lakhs (1 L = 1,00,000)
    const l = val / 100000;
    return `₹${l.toFixed(1)} L`;
  } else if (absVal >= 1000) {
    // Thousands
    const k = val / 1000;
    return `₹${k.toFixed(0)}k`;
  }

  return "₹" + Math.round(val).toLocaleString("en-IN");
}

/**
 * Format standard percentage
 */
export function formatPct(val: number, decimals: number = 1): string {
  if (isNaN(val)) return "0%";
  return `${val.toFixed(decimals)}%`;
}

/**
 * Return on Security Investment (ROSI)
 * Formula: ((Risk Loss Reduction - Cost) / Cost) * 100
 */
export function calculateROSI(annualLossReductionINR: number, investmentCostINR: number): number {
  if (investmentCostINR <= 0) return 0;
  return ((annualLossReductionINR - investmentCostINR) / investmentCostINR) * 100;
}

/**
 * Risk score to category
 */
export function getRiskCategory(score: number): SeverityLevel {
  if (score >= 75) return "Critical";
  if (score >= 55) return "High";
  if (score >= 30) return "Medium";
  return "Low";
}

/**
 * Tailwind classes for Risk / Severity Badges
 */
export function getSeverityBadgeClass(level: SeverityLevel | CriticalityLevel): string {
  switch (level) {
    case "Critical":
      return "bg-rose-500/15 text-rose-400 border border-rose-500/30";
    case "High":
      return "bg-amber-500/15 text-amber-400 border border-amber-500/30";
    case "Medium":
      return "bg-yellow-500/15 text-yellow-300 border border-yellow-500/30";
    case "Low":
      return "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30";
    default:
      return "bg-slate-700/50 text-slate-300 border border-slate-600/30";
  }
}

export function getSeverityColor(level: SeverityLevel | CriticalityLevel): string {
  switch (level) {
    case "Critical":
      return "#f43f5e";
    case "High":
      return "#f59e0b";
    case "Medium":
      return "#eab308";
    case "Low":
      return "#10b981";
    default:
      return "#64748b";
  }
}

/**
 * Mathematical Risk Quantification Formula:
 * Risk Score = Vulnerability Severity × Asset Criticality × Exposure × Control Weakness
 * Normalized to 0 - 100 scale.
 */
export function calculateRiskScore(
  vulnerabilitySeverity: number, // 1 - 10
  assetCriticality: number, // 1 - 10
  exposureIndex: number, // 0.1 - 1.0
  controlWeakness: number // 0.1 - 1.0
): number {
  // Max potential product = 10 * 10 * 1.0 * 1.0 = 100
  const rawScore = vulnerabilitySeverity * assetCriticality * exposureIndex * controlWeakness;
  return Math.min(100, Math.max(0, Math.round(rawScore * 10) / 10));
}
