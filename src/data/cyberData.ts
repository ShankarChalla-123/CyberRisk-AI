import { Asset, Vulnerability, SecurityInvestment, RiskAnalysisItem } from "../types";
import { calculateRiskScore, getRiskCategory } from "../utils/formatters";

export const INITIAL_ASSETS: Asset[] = [
  {
    id: "asset-1",
    name: "Customer Database",
    type: "Enterprise Data Warehouse / PII",
    host: "db-cluster-primary.internal",
    criticality: "Critical",
    criticalityWeight: 9.8,
    businessValueINR: 80000000, // ₹8.00 Cr
    exposureIndex: 0.90,
    controlWeakness: 0.65,
    riskLevel: "Critical",
    financialExposureINR: 31500000, // ₹3.15 Cr
    associatedCVEs: ["CVE-2023-34362", "CVE-2024-27198"],
    description: "Contains 4.8 million customer records, KYC documents, credit card tokens, and hashed authentication secrets.",
    owner: "Core Data Platform Team",
    dataClassification: "Restricted / PII",
    complianceImpact: ["DPDP Act (India)", "PCI-DSS v4.0", "ISO 27001"],
  },
  {
    id: "asset-2",
    name: "Payment Server",
    type: "Core Transaction Engine",
    host: "prod-pay-gateway-01.in",
    criticality: "Critical",
    criticalityWeight: 9.5,
    businessValueINR: 45000000, // ₹4.50 Cr
    exposureIndex: 0.85,
    controlWeakness: 0.70,
    riskLevel: "Critical",
    financialExposureINR: 18200000, // ₹1.82 Cr
    associatedCVEs: ["CVE-2024-6387", "CVE-2024-3400"],
    description: "Handles UPI payment orchestration, bank settlement webhooks, and merchant clearing transactions.",
    owner: "FinTech Engineering Team",
    dataClassification: "Confidential / Financial",
    complianceImpact: ["RBI Cyber Security Framework", "PCI-DSS v4.0"],
  },
  {
    id: "asset-3",
    name: "IAM Infrastructure",
    type: "Identity Provider & Bastion Cluster",
    host: "iam-auth.corp.in",
    criticality: "Critical",
    criticalityWeight: 9.2,
    businessValueINR: 60000000, // ₹6.00 Cr
    exposureIndex: 0.75,
    controlWeakness: 0.80,
    riskLevel: "Critical",
    financialExposureINR: 24000000, // ₹2.40 Cr
    associatedCVEs: ["CVE-2024-6387", "CVE-2023-48795"],
    description: "Enterprise Okta/Keycloak single sign-on directory, privileged access management (PAM), and production bastion keys.",
    owner: "SecOps Identity Team",
    dataClassification: "Restricted / PII",
    complianceImpact: ["ISO 27001", "SOC 2 Type II"],
  },
  {
    id: "asset-4",
    name: "API Gateway",
    type: "Edge Reverse Proxy & Ingress",
    host: "api.edge.cloud",
    criticality: "High",
    criticalityWeight: 8.5,
    businessValueINR: 32000000, // ₹3.20 Cr
    exposureIndex: 0.95,
    controlWeakness: 0.60,
    riskLevel: "High",
    financialExposureINR: 12500000, // ₹1.25 Cr
    associatedCVEs: ["CVE-2024-3400", "CVE-2024-27198"],
    description: "Public edge ingress handling 45,000 req/sec for mobile clients, partner B2B integrations, and web consumers.",
    owner: "Infrastructure & Platform Team",
    dataClassification: "Confidential / Financial",
    complianceImpact: ["OWASP API Top 10", "SOC 2 Type II"],
  },
  {
    id: "asset-5",
    name: "Kubernetes Production Cluster",
    type: "Microservices Compute Mesh",
    host: "k8s-prod-in-south",
    criticality: "High",
    criticalityWeight: 8.0,
    businessValueINR: 28000000, // ₹2.80 Cr
    exposureIndex: 0.70,
    controlWeakness: 0.50,
    riskLevel: "High",
    financialExposureINR: 8500000, // ₹85 L
    associatedCVEs: ["CVE-2024-21626"],
    description: "128-node Kubernetes production cluster running microservices, order dispatchers, and messaging workers.",
    owner: "DevOps & Cloud Engineering",
    dataClassification: "Internal Operational",
    complianceImpact: ["CIS Kubernetes Benchmark", "ISO 27001"],
  },
  {
    id: "asset-6",
    name: "Employee Workstations & SaaS",
    type: "End-User Fleet & Workspace",
    host: "corp-fleet-fleet",
    criticality: "Medium",
    criticalityWeight: 6.0,
    businessValueINR: 15000000, // ₹1.50 Cr
    exposureIndex: 0.60,
    controlWeakness: 0.55,
    riskLevel: "Medium",
    financialExposureINR: 4200000, // ₹42 L
    associatedCVEs: ["CVE-2023-48795"],
    description: "650 corporate macOS/Windows laptops and Google Workspace tenant.",
    owner: "IT Support & Corporate Systems",
    dataClassification: "Internal Operational",
    complianceImpact: ["SOC 2 Type II"],
  },
];

export const INITIAL_VULNERABILITIES: Vulnerability[] = [
  {
    id: "vuln-1",
    cve: "CVE-2024-6387",
    title: "RegreSSHion: OpenSSH Server Remote Code Execution (RCE)",
    cvssScore: 9.8,
    severity: "Critical",
    exploitAvailability: "PoC Publicly Available",
    affectedAssetId: "asset-2",
    affectedAssetName: "Payment Server & IAM Infrastructure",
    estimatedFinancialImpactINR: 14500000, // ₹1.45 Cr (Single Loss Expectancy)
    attackVector: "Network",
    remediationSLA: "24 Hours (Overdue)",
    remediationAction: "Upgrade OpenSSH package to 9.8p1 or set LoginGraceTime to 0.",
    patchStatus: "Unpatched",
    publishedDate: "2024-07-01",
  },
  {
    id: "vuln-2",
    cve: "CVE-2023-34362",
    title: "MOVEit Transfer SQL Injection & Remote Mass Exfiltration",
    cvssScore: 9.8,
    severity: "Critical",
    exploitAvailability: "Weaponized in Wild",
    affectedAssetId: "asset-1",
    affectedAssetName: "Customer Database",
    estimatedFinancialImpactINR: 21000000, // ₹2.10 Cr
    attackVector: "Network",
    remediationSLA: "24 Hours",
    remediationAction: "Apply vendor emergency cumulative patch; block HTTP/HTTPS traffic to ports 80/443 on file transfer bastion.",
    patchStatus: "In Progress",
    publishedDate: "2023-05-31",
  },
  {
    id: "vuln-3",
    cve: "CVE-2024-3400",
    title: "PAN-OS GlobalProtect Command Injection 0-Day",
    cvssScore: 10.0,
    severity: "Critical",
    exploitAvailability: "Active 0-Day Campaign",
    affectedAssetId: "asset-4",
    affectedAssetName: "API Gateway",
    estimatedFinancialImpactINR: 11500000, // ₹1.15 Cr
    attackVector: "Network",
    remediationSLA: "Immediate",
    remediationAction: "Enable Threat ID 95187 and upgrade PAN-OS firmware hotfix.",
    patchStatus: "Unpatched",
    publishedDate: "2024-04-12",
  },
  {
    id: "vuln-4",
    cve: "CVE-2024-21626",
    title: "Leaky Vessels: runc Container Breakout / Host FS Access",
    cvssScore: 8.6,
    severity: "High",
    exploitAvailability: "PoC Publicly Available",
    affectedAssetId: "asset-5",
    affectedAssetName: "Kubernetes Production Cluster",
    estimatedFinancialImpactINR: 7500000, // ₹75 L
    attackVector: "Local",
    remediationSLA: "7 Days",
    remediationAction: "Update runc binary to >= 1.1.12 across all Kubernetes container nodes.",
    patchStatus: "In Progress",
    publishedDate: "2024-01-31",
  },
  {
    id: "vuln-5",
    cve: "CVE-2024-27198",
    title: "JetBrains TeamCity Authentication Bypass to RCE",
    cvssScore: 9.8,
    severity: "Critical",
    exploitAvailability: "Weaponized in Wild",
    affectedAssetId: "asset-4",
    affectedAssetName: "API Gateway & CI/CD",
    estimatedFinancialImpactINR: 9000000, // ₹90 L
    attackVector: "Network",
    remediationSLA: "48 Hours",
    remediationAction: "Upgrade TeamCity server to version 2023.11.4 or rotate all API build tokens.",
    patchStatus: "Unpatched",
    publishedDate: "2024-03-04",
  },
  {
    id: "vuln-6",
    cve: "CVE-2023-48795",
    title: "Terrapin Attack: SSH Protocol Prefix Truncation & Integrity Downgrade",
    cvssScore: 5.9,
    severity: "Medium",
    exploitAvailability: "Theoretical / Complex",
    affectedAssetId: "asset-3",
    affectedAssetName: "IAM Infrastructure",
    estimatedFinancialImpactINR: 2800000, // ₹28 L
    attackVector: "Network",
    remediationSLA: "30 Days",
    remediationAction: "Disable ChaCha20-Poly1305 and encrypt-then-mac (etm) ciphers in sshd_config.",
    patchStatus: "Mitigated",
    publishedDate: "2023-12-18",
  },
];

export const SECURITY_INVESTMENTS: SecurityInvestment[] = [
  {
    id: "inv-mfa",
    name: "MFA (Enterprise FIDO2 & Phishing-Resistant MFA)",
    category: "Identity & Access",
    costINR: 650000, // ₹6.5 Lakh
    riskReductionPct: 28,
    implementationTimeWeeks: 2,
    description: "Roll out hardware security keys and phishing-resistant biometric WebAuthn across all IAM, SSH bastions, and employee accounts.",
    keyMitigations: [
      "Eliminates 85% of credential stuffing attack surface",
      "Blocks lateral account takeover after credential dump",
      "Hardware token binding for production SSH & cloud portals",
    ],
    targetedAssets: ["IAM Infrastructure", "Payment Server", "Employee Workstations & SaaS"],
    primaryCVEsNeutralized: ["CVE-2023-48795", "Credential Compromise"],
  },
  {
    id: "inv-patching",
    name: "Critical Patching Program (72h SLA & Automated Testing)",
    category: "Vulnerability Management",
    costINR: 400000, // ₹4.0 Lakh
    riskReductionPct: 22,
    implementationTimeWeeks: 1,
    description: "Automated vulnerability orchestration with staging canary tests to deploy OS and dependency patches within 72 hours of zero-day release.",
    keyMitigations: [
      "Immediate closure of CVE-2024-6387 (RegreSSHion)",
      "Automated Linux kernel and OpenSSH hotpatching",
      "Reduces vulnerability dwell time from 42 days to 3 days",
    ],
    targetedAssets: ["Payment Server", "IAM Infrastructure", "Kubernetes Production Cluster"],
    primaryCVEsNeutralized: ["CVE-2024-6387", "CVE-2024-21626", "CVE-2024-27198"],
  },
  {
    id: "inv-edr",
    name: "EDR (Next-Gen Endpoint Detection & Response + 24/7 SOC)",
    category: "Endpoint & Detection",
    costINR: 800000, // ₹8.0 Lakh
    riskReductionPct: 34,
    implementationTimeWeeks: 3,
    description: "Behavioral telemetry agents on 100% of servers & workstations paired with an external 24/7 Managed Detection & Incident Response SOC.",
    keyMitigations: [
      "Real-time memory injection and living-off-the-land detection",
      "Automated endpoint network quarantine within 90 seconds",
      "Continuous threat hunting across Kubernetes & Linux kernels",
    ],
    targetedAssets: ["Customer Database", "Payment Server", "Kubernetes Production Cluster", "Employee Workstations & SaaS"],
    primaryCVEsNeutralized: ["CVE-2023-34362", "CVE-2024-21626", "Ransomware Payloads"],
  },
  {
    id: "inv-segmentation",
    name: "Network Segmentation (Microsegmentation & Zero Trust Zones)",
    category: "Network Architecture",
    costINR: 550000, // ₹5.5 Lakh
    riskReductionPct: 25,
    implementationTimeWeeks: 4,
    description: "Deploy software-defined microsegmentation isolating Payment Server and Customer DB VPCs with strictly whitelisted inter-service mutual TLS.",
    keyMitigations: [
      "Prevents lateral movement from public API Gateway into DB",
      "Air-gaps the Payment PCI cardholder environment",
      "Egress filtering preventing C2 channel communication",
    ],
    targetedAssets: ["Customer Database", "Payment Server", "API Gateway"],
    primaryCVEsNeutralized: ["CVE-2024-3400", "Lateral Escalation"],
  },
  {
    id: "inv-backup",
    name: "Backup System (Air-Gapped Immutable Snapshots & Fast DR)",
    category: "Data Resiliency",
    costINR: 700000, // ₹7.0 Lakh
    riskReductionPct: 30,
    implementationTimeWeeks: 2,
    description: "Write-Once-Read-Many (WORM) air-gapped immutable backup repositories with automated 15-minute transactional snapshot replication and automated DR restore verification.",
    keyMitigations: [
      "Guarantees 100% data recovery without paying ransomware demands",
      "Protects Customer Database against malicious wiper scripts",
      "Reduces Mean Time to Recovery (MTTR) from 5 days to 2 hours",
    ],
    targetedAssets: ["Customer Database", "Payment Server", "IAM Infrastructure"],
    primaryCVEsNeutralized: ["CVE-2023-34362", "Ransomware Extortion"],
  },
  {
    id: "inv-ztna-waf",
    name: "ZTNA & Edge WAF Shield (Zero Trust API Armor)",
    category: "Edge & Application",
    costINR: 500000, // ₹5.0 Lakh
    riskReductionPct: 20,
    implementationTimeWeeks: 2,
    description: "Cloud-native Web Application Firewall with ML bot mitigation, rate limiting, and Zero Trust Network Access for remote administrative bastions.",
    keyMitigations: [
      "Blocks remote code execution payloads targeting API Gateway",
      "DDoS mitigation up to 500 Gbps",
      "Stops automated credential brute-force attempts",
    ],
    targetedAssets: ["API Gateway", "Payment Server"],
    primaryCVEsNeutralized: ["CVE-2024-3400", "CVE-2024-27198"],
  },
];

export const RISK_TREND_DATA = [
  { month: "Jan", riskScore: 88, financialExposureLakhs: 1120, industryBenchmark: 65 },
  { month: "Feb", riskScore: 84, financialExposureLakhs: 1040, industryBenchmark: 64 },
  { month: "Mar", riskScore: 85, financialExposureLakhs: 1060, industryBenchmark: 63 },
  { month: "Apr", riskScore: 82, financialExposureLakhs: 980, industryBenchmark: 62 },
  { month: "May", riskScore: 79, financialExposureLakhs: 920, industryBenchmark: 61 },
  { month: "Jun", riskScore: 76, financialExposureLakhs: 877, industryBenchmark: 60 },
];

/**
 * Generate calculated risk analysis records
 */
export function getInitialRiskAnalysis(): RiskAnalysisItem[] {
  const list: RiskAnalysisItem[] = [
    {
      assetId: "asset-1",
      assetName: "Customer Database",
      vulnerabilityCve: "CVE-2023-34362",
      vulnerabilityTitle: "MOVEit SQL Injection & Data Exfiltration",
      vulnerabilitySeverityScore: 9.8,
      assetCriticalityWeight: 9.8,
      exposureIndex: 0.90,
      controlWeakness: 0.65,
      computedRiskScore: calculateRiskScore(9.8, 9.8, 0.90, 0.65), // ~56.2 -> scaled
      probabilityOfIncidentPct: 38, // 38% annual probability of attack attempt
      singleLossExpectancyINR: 21000000, // ₹2.10 Cr
      expectedAnnualLossINR: Math.round(21000000 * 0.38), // ₹79.8 L
      riskCategory: "Critical",
    },
    {
      assetId: "asset-2",
      assetName: "Payment Server",
      vulnerabilityCve: "CVE-2024-6387",
      vulnerabilityTitle: "RegreSSHion OpenSSH Unauthenticated RCE",
      vulnerabilitySeverityScore: 9.8,
      assetCriticalityWeight: 9.5,
      exposureIndex: 0.85,
      controlWeakness: 0.70,
      computedRiskScore: calculateRiskScore(9.8, 9.5, 0.85, 0.70),
      probabilityOfIncidentPct: 45,
      singleLossExpectancyINR: 14500000,
      expectedAnnualLossINR: Math.round(14500000 * 0.45), // ₹65.25 L
      riskCategory: "Critical",
    },
    {
      assetId: "asset-3",
      assetName: "IAM Infrastructure",
      vulnerabilityCve: "CVE-2024-6387",
      vulnerabilityTitle: "OpenSSH Bastion Privileged Access Bypass",
      vulnerabilitySeverityScore: 9.5,
      assetCriticalityWeight: 9.2,
      exposureIndex: 0.75,
      controlWeakness: 0.80,
      computedRiskScore: calculateRiskScore(9.5, 9.2, 0.75, 0.80),
      probabilityOfIncidentPct: 42,
      singleLossExpectancyINR: 16000000,
      expectedAnnualLossINR: Math.round(16000000 * 0.42), // ₹67.2 L
      riskCategory: "Critical",
    },
    {
      assetId: "asset-4",
      assetName: "API Gateway",
      vulnerabilityCve: "CVE-2024-3400",
      vulnerabilityTitle: "PAN-OS GlobalProtect Command Injection 0-Day",
      vulnerabilitySeverityScore: 10.0,
      assetCriticalityWeight: 8.5,
      exposureIndex: 0.95,
      controlWeakness: 0.60,
      computedRiskScore: calculateRiskScore(10.0, 8.5, 0.95, 0.60),
      probabilityOfIncidentPct: 52,
      singleLossExpectancyINR: 11500000,
      expectedAnnualLossINR: Math.round(11500000 * 0.52), // ₹59.8 L
      riskCategory: "Critical",
    },
    {
      assetId: "asset-5",
      assetName: "Kubernetes Production Cluster",
      vulnerabilityCve: "CVE-2024-21626",
      vulnerabilityTitle: "runc Leaky Vessels Container Escape",
      vulnerabilitySeverityScore: 8.6,
      assetCriticalityWeight: 8.0,
      exposureIndex: 0.70,
      controlWeakness: 0.50,
      computedRiskScore: calculateRiskScore(8.6, 8.0, 0.70, 0.50),
      probabilityOfIncidentPct: 28,
      singleLossExpectancyINR: 7500000,
      expectedAnnualLossINR: Math.round(7500000 * 0.28), // ₹21.0 L
      riskCategory: "High",
    },
    {
      assetId: "asset-3",
      assetName: "IAM Infrastructure",
      vulnerabilityCve: "CVE-2023-48795",
      vulnerabilityTitle: "Terrapin SSH Protocol Prefix Truncation",
      vulnerabilitySeverityScore: 5.9,
      assetCriticalityWeight: 9.2,
      exposureIndex: 0.75,
      controlWeakness: 0.40,
      computedRiskScore: calculateRiskScore(5.9, 9.2, 0.75, 0.40),
      probabilityOfIncidentPct: 15,
      singleLossExpectancyINR: 2800000,
      expectedAnnualLossINR: Math.round(2800000 * 0.15), // ₹4.2 L
      riskCategory: "Medium",
    },
  ];

  return list;
}
