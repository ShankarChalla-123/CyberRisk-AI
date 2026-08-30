import React, { createContext, useContext, useState, useMemo, useCallback } from "react";
import {
  ActiveTab,
  Asset,
  Vulnerability,
  SecurityInvestment,
  RiskAnalysisItem,
  ScenarioParameters,
  OptimizationResult,
  BlockchainBlock,
  BlockchainEventType,
} from "../types";
import {
  INITIAL_ASSETS,
  INITIAL_VULNERABILITIES,
  SECURITY_INVESTMENTS,
  getInitialRiskAnalysis,
} from "../data/cyberData";
import { calculateROSI, calculateRiskScore, formatINR } from "../utils/formatters";
import {
  INITIAL_AUDIT_BLOCKS,
  calculateBlockHash,
  verifyChainIntegrity,
  ChainVerificationResult,
} from "../utils/blockchain";

interface CyberRiskContextType {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  assets: Asset[];
  vulnerabilities: Vulnerability[];
  investments: SecurityInvestment[];
  riskAnalysisList: RiskAnalysisItem[];
  budgetINR: number;
  setBudgetINR: (budget: number) => void;
  selectedInvestmentIds: string[];
  toggleInvestment: (id: string) => void;
  setSelectedInvestmentIds: (ids: string[]) => void;
  applyAIRecommendedPackage: () => void;
  scenarioParams: ScenarioParameters;
  updateScenarioParams: (params: Partial<ScenarioParameters>) => void;
  resetScenarioParams: () => void;
  patchVulnerability: (vulnId: string) => void;
  optimalResult: OptimizationResult;
  // Dynamic metrics reflecting active applied scenario / selected investments
  currentRiskScore: number;
  currentFinancialExposureINR: number;
  baselineRiskScore: number;
  baselineFinancialExposureINR: number;
  criticalAssetsCount: number;
  highRiskVulnsCount: number;
  activeMitigationCount: number;
  // Blockchain Audit Trail State & Methods
  auditChain: BlockchainBlock[];
  addAuditBlock: (
    eventType: BlockchainEventType,
    description: string,
    overrideRiskScore?: number,
    overrideExposureINR?: number,
    metadata?: Record<string, any>
  ) => BlockchainBlock;
  verifyChain: () => ChainVerificationResult;
  tamperBlock: (blockIndex: number, tamperedDescription: string) => void;
  restoreChain: () => void;
}

const DEFAULT_SCENARIO: ScenarioParameters = {
  mfaEnabled: "disabled",
  patchCoveragePct: 45,
  edrCoveragePct: 30,
  networkSegmentation: "flat",
  backupImmutability: "traditional",
  remediationDelayDays: 0,
  activeZeroDayEmergence: false,
};

const CyberRiskContext = createContext<CyberRiskContextType | undefined>(undefined);

export const CyberRiskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [assets, setAssets] = useState<Asset[]>(INITIAL_ASSETS);
  const [vulnerabilities, setVulnerabilities] = useState<Vulnerability[]>(INITIAL_VULNERABILITIES);
  const [investments] = useState<SecurityInvestment[]>(SECURITY_INVESTMENTS);
  const [riskAnalysisList, setRiskAnalysisList] = useState<RiskAnalysisItem[]>(getInitialRiskAnalysis());

  // Budget state for optimizer (default ₹10 Lakh = 10,00,000)
  const [budgetINR, setBudgetINR] = useState<number>(1000000);

  // Selected investments for active deployment / simulation
  const [selectedInvestmentIds, setSelectedInvestmentIds] = useState<string[]>([
    "inv-patching",
    "inv-segmentation",
  ]);

  // Scenario Simulator parameters
  const [scenarioParams, setScenarioParams] = useState<ScenarioParameters>(DEFAULT_SCENARIO);

  // Baselines
  const baselineRiskScore = 76;
  const baselineFinancialExposureINR = 87700000; // ₹8.77 Crore

  // Knapsack Optimizer: Finds the combination of investments that maximizes risk reduction without exceeding budget
  const optimalResult = useMemo<OptimizationResult>(() => {
    const available = investments;
    const n = available.length;
    let bestCombination: string[] = [];
    let maxReductionScore = 0;

    // Power set iteration (2^6 = 64 combinations, instantaneous and exact)
    for (let i = 0; i < (1 << n); i++) {
      let currentCost = 0;
      const currentCombo: string[] = [];
      let combinedReductionFactor = 0;

      for (let j = 0; j < n; j++) {
        if ((i >> j) & 1) {
          currentCost += available[j].costINR;
          currentCombo.push(available[j].id);
          // Diminishing returns model for cyber risk reduction
          const standaloneFactor = available[j].riskReductionPct / 100;
          combinedReductionFactor = combinedReductionFactor + standaloneFactor * (1 - combinedReductionFactor);
        }
      }

      if (currentCost <= budgetINR && combinedReductionFactor > maxReductionScore) {
        maxReductionScore = combinedReductionFactor;
        bestCombination = currentCombo;
      }
    }

    const totalCostINR = bestCombination.reduce((sum, id) => {
      const inv = available.find((item) => item.id === id);
      return sum + (inv ? inv.costINR : 0);
    }, 0);

    const reductionPct = Math.round(maxReductionScore * 1000) / 10;
    const riskAfter = Math.max(12, Math.round(baselineRiskScore * (1 - maxReductionScore)));
    const exposureAfterINR = Math.round(baselineFinancialExposureINR * (1 - maxReductionScore));
    const annualSavingsINR = baselineFinancialExposureINR - exposureAfterINR;
    const rosiPct = calculateROSI(annualSavingsINR, totalCostINR);

    return {
      recommendedIds: bestCombination,
      totalCostINR,
      remainingBudgetINR: Math.max(0, budgetINR - totalCostINR),
      riskBefore: baselineRiskScore,
      riskAfter,
      riskReductionPct: reductionPct,
      exposureBeforeINR: baselineFinancialExposureINR,
      exposureAfterINR,
      annualSavingsINR,
      rosiPct: Math.round(rosiPct),
    };
  }, [investments, budgetINR, baselineRiskScore, baselineFinancialExposureINR]);

  // Compute dynamic risk score and financial exposure based on active investments + scenario parameters
  const { currentRiskScore, currentFinancialExposureINR } = useMemo(() => {
    // 1. Calculate investment reduction factor
    let investmentReductionFactor = 0;
    selectedInvestmentIds.forEach((id) => {
      const inv = investments.find((item) => item.id === id);
      if (inv) {
        const factor = inv.riskReductionPct / 100;
        investmentReductionFactor = investmentReductionFactor + factor * (1 - investmentReductionFactor);
      }
    });

    // 2. Scenario modifiers
    let scenarioMultiplier = 1.0;

    // MFA impact
    if (scenarioParams.mfaEnabled === "enforced") {
      scenarioMultiplier *= 0.72; // -28% risk
    } else if (scenarioParams.mfaEnabled === "partial") {
      scenarioMultiplier *= 0.88; // -12% risk
    }

    // Patch coverage impact
    const patchDiff = (scenarioParams.patchCoveragePct - 45) / 100;
    scenarioMultiplier *= Math.max(0.65, 1 - patchDiff * 0.5);

    // EDR coverage impact
    const edrDiff = (scenarioParams.edrCoveragePct - 30) / 100;
    scenarioMultiplier *= Math.max(0.68, 1 - edrDiff * 0.45);

    // Network segmentation
    if (scenarioParams.networkSegmentation === "microsegmentation") {
      scenarioMultiplier *= 0.75;
    } else if (scenarioParams.networkSegmentation === "dmz") {
      scenarioMultiplier *= 0.90;
    }

    // Backup immutability
    if (scenarioParams.backupImmutability === "airgapped_immutable") {
      scenarioMultiplier *= 0.78;
    }

    // Delay penalty (increases financial exposure exponentially)
    if (scenarioParams.remediationDelayDays > 0) {
      const delayPenalty = (scenarioParams.remediationDelayDays / 30) * 0.12;
      scenarioMultiplier *= 1 + delayPenalty;
    }

    // Zero-day surge
    if (scenarioParams.activeZeroDayEmergence) {
      scenarioMultiplier *= 1.35; // +35% risk surge
    }

    // Combine base, investments, and scenarios
    const netReduction = Math.min(0.88, investmentReductionFactor);
    const combinedScore = baselineRiskScore * (1 - netReduction) * scenarioMultiplier;
    const finalScore = Math.min(99, Math.max(10, Math.round(combinedScore)));

    const combinedExposure = baselineFinancialExposureINR * (1 - netReduction) * scenarioMultiplier;
    const finalExposure = Math.round(combinedExposure);

    return {
      currentRiskScore: finalScore,
      currentFinancialExposureINR: finalExposure,
    };
  }, [
    selectedInvestmentIds,
    investments,
    scenarioParams,
    baselineRiskScore,
    baselineFinancialExposureINR,
  ]);

  // Blockchain Audit Ledger State
  const [auditChain, setAuditChain] = useState<BlockchainBlock[]>(() => INITIAL_AUDIT_BLOCKS);

  // Function to create and append a new verified block
  const addAuditBlock = useCallback(
    (
      eventType: BlockchainEventType,
      description: string,
      overrideRiskScore?: number,
      overrideExposureINR?: number,
      metadata?: Record<string, any>
    ): BlockchainBlock => {
      let createdBlock: BlockchainBlock = null as any;

      setAuditChain((prevChain) => {
        const lastBlock = prevChain[prevChain.length - 1];
        const nextBlockNumber = lastBlock ? lastBlock.blockNumber + 1 : 0;
        const prevHash = lastBlock ? lastBlock.hash : "0x0000000000000000000000000000000000000000000000000000000000000000";
        const now = new Date();
        const timestamp = now.toISOString();
        const formattedTime = now.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });

        const effectiveRiskScore = overrideRiskScore !== undefined ? overrideRiskScore : currentRiskScore;
        const effectiveExposure = overrideExposureINR !== undefined ? overrideExposureINR : currentFinancialExposureINR;

        const hash = calculateBlockHash(
          nextBlockNumber,
          timestamp,
          eventType,
          description,
          effectiveRiskScore,
          effectiveExposure,
          prevHash
        );

        createdBlock = {
          blockNumber: nextBlockNumber,
          timestamp,
          formattedTime,
          eventType,
          description,
          riskScore: effectiveRiskScore,
          financialExposureINR: effectiveExposure,
          previousHash: prevHash,
          hash,
          verificationStatus: "Verified",
          metadata,
        };

        return [...prevChain, createdBlock];
      });

      return createdBlock;
    },
    [currentRiskScore, currentFinancialExposureINR]
  );

  const verifyChain = useCallback((): ChainVerificationResult => {
    return verifyChainIntegrity(auditChain);
  }, [auditChain]);

  const tamperBlock = useCallback((blockIndex: number, tamperedDescription: string) => {
    setAuditChain((prev) =>
      prev.map((block, idx) => {
        if (idx === blockIndex) {
          return {
            ...block,
            description: tamperedDescription,
            verificationStatus: "Tampered",
          };
        }
        return block;
      })
    );
  }, []);

  const restoreChain = useCallback(() => {
    setAuditChain(INITIAL_AUDIT_BLOCKS);
  }, []);

  const applyAIRecommendedPackage = useCallback(() => {
    setSelectedInvestmentIds(optimalResult.recommendedIds);
    // Automatically record to blockchain audit ledger
    addAuditBlock(
      "Investment Optimization Applied",
      `AI-recommended portfolio deployed under ₹${(budgetINR / 100000).toFixed(1)}L budget cap. Risk reduced by ${optimalResult.riskReductionPct}% (${optimalResult.riskBefore} → ${optimalResult.riskAfter}). Projected ROSI: ${optimalResult.rosiPct}%.`,
      optimalResult.riskAfter,
      optimalResult.exposureAfterINR,
      {
        recommendedIds: optimalResult.recommendedIds,
        totalCostINR: optimalResult.totalCostINR,
        rosiPct: optimalResult.rosiPct,
      }
    );
  }, [optimalResult, budgetINR, addAuditBlock]);

  const toggleInvestment = useCallback((id: string) => {
    const inv = investments.find((item) => item.id === id);
    const isCurrentlySelected = selectedInvestmentIds.includes(id);
    
    setSelectedInvestmentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );

    if (inv) {
      const eventType: BlockchainEventType = isCurrentlySelected ? "Security Control Disabled" : "Security Control Enabled";
      addAuditBlock(
        eventType,
        `${inv.name} (${inv.category}) ${isCurrentlySelected ? "deactivated" : "activated"}. Cost: ${formatINR(inv.costINR)}, Single-Control Risk Mitigation: ${inv.riskReductionPct}%.`,
        undefined,
        undefined,
        { investmentId: id, costINR: inv.costINR }
      );
    }
  }, [investments, selectedInvestmentIds, addAuditBlock]);

  const updateScenarioParams = useCallback((params: Partial<ScenarioParameters>) => {
    setScenarioParams((prev) => ({ ...prev, ...params }));

    let eventType: BlockchainEventType = "Scenario Simulation Applied";
    let desc = "What-If risk simulation parameters adjusted.";

    if (params.mfaEnabled) {
      eventType = "MFA Coverage Changed";
      desc = `MFA policy modified to: ${params.mfaEnabled.toUpperCase()}. Target: FIDO2 Hardware token enforcement.`;
    } else if (params.patchCoveragePct !== undefined) {
      eventType = "Patch Coverage Changed";
      desc = `Vulnerability patching SLA coverage set to ${params.patchCoveragePct}%.`;
    } else if (params.edrCoveragePct !== undefined) {
      eventType = "EDR Coverage Changed";
      desc = `Endpoint Detection and Response fleet coverage scaled to ${params.edrCoveragePct}%.`;
    } else if (params.networkSegmentation) {
      eventType = "Security Control Enabled";
      desc = `Network segmentation topology updated to: ${params.networkSegmentation}.`;
    } else if (params.backupImmutability) {
      eventType = "Disaster Recovery Architecture Updated";
      desc = `Disaster recovery storage architecture set to: ${params.backupImmutability}.`;
    } else if (params.activeZeroDayEmergence !== undefined) {
      eventType = "Scenario Simulation Applied";
      desc = params.activeZeroDayEmergence
        ? "Active Zero-Day Threat Surge campaign simulated on external perimeter."
        : "Zero-Day threat surge status normalized.";
    }

    addAuditBlock(eventType, desc);
  }, [addAuditBlock]);

  const resetScenarioParams = useCallback(() => {
    setScenarioParams(DEFAULT_SCENARIO);
    addAuditBlock(
      "Scenario Simulation Applied",
      "Scenario simulator reset to organizational baseline posture (76/100 risk score, ₹8.77 Cr exposure).",
      baselineRiskScore,
      baselineFinancialExposureINR
    );
  }, [baselineRiskScore, baselineFinancialExposureINR, addAuditBlock]);

  const patchVulnerability = useCallback((vulnId: string) => {
    const targetVuln = vulnerabilities.find((v) => v.id === vulnId);
    setVulnerabilities((prev) =>
      prev.map((v) =>
        v.id === vulnId ? { ...v, patchStatus: "Patched" } : v
      )
    );
    setRiskAnalysisList((prev) =>
      prev.filter((r) => !vulnId.includes(r.vulnerabilityCve))
    );

    if (targetVuln) {
      addAuditBlock(
        "Vulnerability Remediated",
        `Vulnerability ${targetVuln.cve} (${targetVuln.title}, CVSS ${targetVuln.cvss}) marked as Patched on asset ${targetVuln.affectedAsset}. Attack surface mitigated.`,
        undefined,
        undefined,
        { cve: targetVuln.cve, cvss: targetVuln.cvss, asset: targetVuln.affectedAsset }
      );
    }
  }, [vulnerabilities, addAuditBlock]);

  const criticalAssetsCount = useMemo(
    () => assets.filter((a) => a.criticality === "Critical" || a.riskLevel === "Critical").length,
    [assets]
  );

  const highRiskVulnsCount = useMemo(
    () =>
      vulnerabilities.filter(
        (v) => (v.severity === "Critical" || v.severity === "High") && v.patchStatus !== "Patched"
      ).length,
    [vulnerabilities]
  );

  return (
    <CyberRiskContext.Provider
      value={{
        activeTab,
        setActiveTab,
        assets,
        vulnerabilities,
        investments,
        riskAnalysisList,
        budgetINR,
        setBudgetINR,
        selectedInvestmentIds,
        toggleInvestment,
        setSelectedInvestmentIds,
        applyAIRecommendedPackage,
        scenarioParams,
        updateScenarioParams,
        resetScenarioParams,
        patchVulnerability,
        optimalResult,
        currentRiskScore,
        currentFinancialExposureINR,
        baselineRiskScore,
        baselineFinancialExposureINR,
        criticalAssetsCount,
        highRiskVulnsCount,
        activeMitigationCount: selectedInvestmentIds.length,
        auditChain,
        addAuditBlock,
        verifyChain,
        tamperBlock,
        restoreChain,
      }}
    >
      {children}
    </CyberRiskContext.Provider>
  );
};

export function useCyberRisk() {
  const context = useContext(CyberRiskContext);
  if (!context) {
    throw new Error("useCyberRisk must be used within a CyberRiskProvider");
  }
  return context;
}
