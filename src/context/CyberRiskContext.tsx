import React, { createContext, useContext, useState, useMemo, useCallback } from "react";
import {
  ActiveTab,
  Asset,
  Vulnerability,
  SecurityInvestment,
  RiskAnalysisItem,
  ScenarioParameters,
} from "../types";
import {
  INITIAL_ASSETS,
  INITIAL_VULNERABILITIES,
  SECURITY_INVESTMENTS,
  getInitialRiskAnalysis,
} from "../data/cyberData";
import { calculateROSI, calculateRiskScore } from "../utils/formatters";

interface OptimizationResult {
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

  const applyAIRecommendedPackage = useCallback(() => {
    setSelectedInvestmentIds(optimalResult.recommendedIds);
  }, [optimalResult.recommendedIds]);

  const toggleInvestment = useCallback((id: string) => {
    setSelectedInvestmentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const updateScenarioParams = useCallback((params: Partial<ScenarioParameters>) => {
    setScenarioParams((prev) => ({ ...prev, ...params }));
  }, []);

  const resetScenarioParams = useCallback(() => {
    setScenarioParams(DEFAULT_SCENARIO);
  }, []);

  const patchVulnerability = useCallback((vulnId: string) => {
    setVulnerabilities((prev) =>
      prev.map((v) =>
        v.id === vulnId ? { ...v, patchStatus: "Patched" } : v
      )
    );
    setRiskAnalysisList((prev) =>
      prev.filter((r) => !vulnId.includes(r.vulnerabilityCve))
    );
  }, []);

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
