import React from "react";
import { CyberRiskProvider, useCyberRisk } from "./context/CyberRiskContext";
import { Sidebar } from "./components/layout/Sidebar";
import { Header } from "./components/layout/Header";
import { ExecutiveDashboard } from "./components/pages/ExecutiveDashboard";
import { AssetsView } from "./components/pages/AssetsView";
import { VulnerabilitiesView } from "./components/pages/VulnerabilitiesView";
import { RiskAnalysisView } from "./components/pages/RiskAnalysisView";
import { InvestmentOptimizerView } from "./components/pages/InvestmentOptimizerView";
import { ScenarioSimulatorView } from "./components/pages/ScenarioSimulatorView";
import { AiRiskAssistantView } from "./components/pages/AiRiskAssistantView";
import { ComplianceView } from "./components/pages/ComplianceView";
import { BlockchainAuditView } from "./components/pages/BlockchainAuditView";
import { ReportsView } from "./components/pages/ReportsView";

const MainContent: React.FC = () => {
  const { activeTab } = useCyberRisk();

  const renderActiveView = () => {
    switch (activeTab) {
      case "dashboard":
        return <ExecutiveDashboard />;
      case "assets":
        return <AssetsView />;
      case "vulnerabilities":
        return <VulnerabilitiesView />;
      case "risk-analysis":
        return <RiskAnalysisView />;
      case "investment-optimizer":
        return <InvestmentOptimizerView />;
      case "scenario-simulator":
        return <ScenarioSimulatorView />;
      case "ai-assistant":
        return <AiRiskAssistantView />;
      case "compliance":
        return <ComplianceView />;
      case "blockchain-audit":
        return <BlockchainAuditView />;
      case "reports":
        return <ReportsView />;
      default:
        return <ExecutiveDashboard />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 cyber-grid">
      {/* Fixed Left Sidebar */}
      <Sidebar />

      {/* Main App Canvas */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        <Header />
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <CyberRiskProvider>
      <MainContent />
    </CyberRiskProvider>
  );
}
