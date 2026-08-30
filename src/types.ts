export type CriticalityLevel = "Critical" | "High" | "Medium" | "Low";
export type SeverityLevel = "Critical" | "High" | "Medium" | "Low";
export type ExploitAvailability = "Weaponized in Wild" | "PoC Publicly Available" | "Active 0-Day Campaign" | "Theoretical / Complex" | "No Known Exploit";

export interface Asset {
  id: string;
  name: string;
  type: string;
  host: string;
  criticality: CriticalityLevel;
  criticalityWeight: number; // 1 - 10
  businessValueINR: number; // in INR (e.g. 80000000 = 8 Cr)
  exposureIndex: number; // 0.1 - 1.0 (internet exposure, API surface)
  controlWeakness: number; // 0.1 - 1.0 (unmitigated surface)
  riskLevel: SeverityLevel;
  financialExposureINR: number; // Estimated Annual Financial Exposure (EAL)
  associatedCVEs: string[];
  description: string;
  owner: string;
  dataClassification: "Restricted / PII" | "Confidential / Financial" | "Internal Operational" | "Public";
  complianceImpact: string[];
}

export interface Vulnerability {
  id: string;
  cve: string;
  title: string;
  cvssScore: number; // 0.0 - 10.0
  severity: SeverityLevel;
  exploitAvailability: ExploitAvailability;
  affectedAssetId: string;
  affectedAssetName: string;
  estimatedFinancialImpactINR: number; // Single Loss Expectancy (SLE) in INR
  attackVector: "Network" | "Adjacent" | "Local" | "Physical";
  remediationSLA: string;
  remediationAction: string;
  patchStatus: "Unpatched" | "In Progress" | "Mitigated" | "Patched";
  publishedDate: string;
}

export interface RiskAnalysisItem {
  assetId: string;
  assetName: string;
  vulnerabilityCve: string;
  vulnerabilityTitle: string;
  vulnerabilitySeverityScore: number; // 1 - 10
  assetCriticalityWeight: number; // 1 - 10
  exposureIndex: number; // 0.1 - 1.0
  controlWeakness: number; // 0.1 - 1.0
  computedRiskScore: number; // Score 0 - 100
  probabilityOfIncidentPct: number; // ARO (% annual probability)
  singleLossExpectancyINR: number; // SLE in INR
  expectedAnnualLossINR: number; // EAL / ALE = SLE * (Probability / 100)
  riskCategory: SeverityLevel;
}

export interface SecurityInvestment {
  id: string;
  name: string;
  category: "Identity & Access" | "Vulnerability Management" | "Endpoint & Detection" | "Network Architecture" | "Data Resiliency" | "Edge & Application";
  costINR: number; // in INR
  riskReductionPct: number; // Individual standalone risk reduction (e.g. 28%)
  implementationTimeWeeks: number;
  description: string;
  keyMitigations: string[];
  targetedAssets: string[];
  primaryCVEsNeutralized: string[];
}

export interface ScenarioParameters {
  mfaEnabled: "disabled" | "partial" | "enforced";
  patchCoveragePct: number; // 20 - 100%
  edrCoveragePct: number; // 0 - 100%
  networkSegmentation: "flat" | "dmz" | "microsegmentation";
  backupImmutability: "traditional" | "airgapped_immutable";
  remediationDelayDays: number; // 0, 30, 90, 180 days delay penalty
  activeZeroDayEmergence: boolean;
}

export interface OptimizationResult {
  recommendedIds: string[];
  totalCostINR: number;
  remainingBudgetINR: number;
  riskBefore: number;
  riskAfter: number;
  riskReductionPct: number;
  exposureBeforeINR: number;
  exposureAfterINR: number;
  annualSavingsINR: number;
  rosiPct: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  suggestedActions?: { label: string; actionTab: string }[];
}

export type ActiveTab = 
  | "dashboard"
  | "assets"
  | "vulnerabilities"
  | "risk-analysis"
  | "investment-optimizer"
  | "scenario-simulator"
  | "ai-assistant"
  | "compliance"
  | "blockchain-audit"
  | "reports";

export type BlockchainEventType =
  | "Genesis Block"
  | "Baseline Risk Assessment Generated"
  | "Investment Optimization Applied"
  | "Security Control Enabled"
  | "Security Control Disabled"
  | "MFA Coverage Changed"
  | "EDR Coverage Changed"
  | "Patch Coverage Changed"
  | "Scenario Simulation Applied"
  | "Compliance Assessment Generated"
  | "Executive Report Generated"
  | "Vulnerability Remediated"
  | "Disaster Recovery Architecture Updated";

export interface BlockchainBlock {
  blockNumber: number;
  timestamp: string;
  formattedTime: string;
  eventType: BlockchainEventType;
  description: string;
  riskScore: number;
  financialExposureINR: number;
  previousHash: string;
  hash: string;
  verificationStatus: "Verified" | "Tampered" | "Pending";
  metadata?: Record<string, any>;
}

export type ComplianceFramework = "NIST CSF" | "ISO/IEC 27001" | "CIS Controls";
export type ComplianceStatus = "Implemented" | "Partial" | "Missing";

export interface ComplianceControl {
  id: string;
  controlName: string;
  controlCode: string;
  framework: ComplianceFramework;
  frameworkCategory: string;
  status: ComplianceStatus;
  riskImpact: SeverityLevel;
  description: string;
  affectedAssets: string[];
  mitigationStrategy: string;
  targetCompletion: string;
  estimatedRiskReduction: string;
}

export interface CyberReport {
  id: string;
  name: string;
  type: "executive" | "financial" | "investment" | "compliance";
  description: string;
  generatedDate: string;
  riskScore: number;
  financialExposureINR: number;
  classification: string;
  version: string;
  author: string;
}
