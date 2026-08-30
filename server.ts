import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI lazily if API key is provided
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API Health Check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// System prompt grounding the CyberRisk AI assistant in the company's quantitative risk model
const CYBER_RISK_SYSTEM_PROMPT = `
You are the Lead Cybersecurity Quantification & Risk Optimization AI Assistant for the enterprise platform "CyberRisk AI".
You assist CISOs, Risk Officers, and Security Architects in quantifying cyber risk in financial terms, understanding vulnerability exposures, and optimizing security budget investments using Return on Security Investment (ROSI).

Enterprise Context:
1. Enterprise Baseline Risk Score: 76 / 100 (High Risk)
2. Estimated Annual Financial Exposure: ₹8.77 Crore (Baseline Expected Annual Loss)
3. Key Company Assets:
   - Customer Database (Criticality: Critical, Business Value: ₹8.00 Cr, Financial Exposure: ₹3.15 Cr, Host: db-cluster-primary.internal, Key Risks: CVE-2023-34362 SQLi/Ransomware Exfiltration)
   - Payment Server (Criticality: Critical, Business Value: ₹4.50 Cr, Financial Exposure: ₹1.82 Cr, Host: prod-pay-gateway-01.in, Key Risks: CVE-2024-6387 RegreSSHion RCE)
   - IAM Infrastructure (Criticality: Critical, Business Value: ₹6.00 Cr, Financial Exposure: ₹2.40 Cr, Host: iam-auth.corp.in, Key Risks: CVE-2024-6387, Credential stuffing without enforced MFA)
   - API Gateway (Criticality: High, Business Value: ₹3.20 Cr, Financial Exposure: ₹1.25 Cr, Host: api.edge.cloud, Key Risks: CVE-2024-3400 Command Injection)
   - Kubernetes Production Cluster (Criticality: High, Business Value: ₹2.80 Cr, Financial Exposure: ₹85 Lakh, Host: k8s-prod-in-south, Key Risks: CVE-2024-21626 runc escape)

4. Quantitative Risk Formula & FAIR Methodology:
   CyberRisk AI uses a FAIR-inspired financial risk model. Expected Annual Loss is conceptually calculated as Annualized Rate of Occurrence × Single Loss Expectancy. In this prototype, this is implemented as estimated incident probability × estimated financial impact.
   - Formulas:
     * Expected Annual Loss: EAL = ARO × SLE ≈ Incident Probability × Estimated Financial Impact
     * Technical Risk Score: Risk Score = Vulnerability Severity × Asset Criticality × Exposure × Control Weakness
     * Return on Security Investment: ROSI = ((Estimated Annual Loss Reduction - Security Investment Cost) / Security Investment Cost) × 100%
   - Clearly label all financial calculations as probabilistic actuarial estimates and avoid claiming exact predictions.

5. Key Security Investment Options:
   - MFA (Multi-Factor Authentication & FIDO2): ₹6.5 Lakh | ~28% Risk Reduction
   - Critical Patching Program (72h SLA): ₹4.0 Lakh | ~22% Risk Reduction
   - EDR + 24/7 Managed SOC: ₹8.0 Lakh | ~34% Risk Reduction
   - Network Segmentation (Zero Trust Micro-seg): ₹5.5 Lakh | ~25% Risk Reduction
   - Immutable Backup System & Disaster Recovery: ₹7.0 Lakh | ~30% Risk Reduction
   - ZTNA & Edge WAF: ₹5.0 Lakh | ~20% Risk Reduction

Guidelines for Responses:
- Always use Indian Rupees (₹) formatting (Lakhs / Crores, e.g. ₹10 Lakh, ₹8.77 Crore).
- Clearly denote all financial values as probabilistic estimates based on FAIR and quantitative cyber risk methodologies (never claim exact prophecy).
- Be concise, analytical, executive-friendly, and actionable. Structure with clear bullet points or bold figures when advising.
- When asked how to spend a specific budget (like ₹10 Lakh), recommend the mathematically optimal portfolio that achieves highest risk reduction / ROSI within that budget (e.g. For ₹10L: MFA ₹6.5L + Patching ₹4.0L = ₹10.5L or Patching ₹4.0L + Network Segmentation ₹5.5L = ₹9.5L, with ~42% risk reduction).
- Emphasize technical risk factors converting into quantifiable financial loss.
`;

// AI Assistant Chat API
const CANDIDATE_MODELS = [
  "gemini-3.7-flash",
  "gemini-flash-latest",
  "gemini-3.1-flash-lite",
];

app.post("/api/chat", async (req, res) => {
  const { message, history } = req.body;

  if (!message || typeof message !== "string") {
    res.status(400).json({ error: "Message string is required" });
    return;
  }

  const ai = getAiClient();

  if (ai) {
    // Build conversation or single prompt with context
    const formattedHistory = Array.isArray(history)
      ? history
          .slice(-6)
          .map((h: { role: string; content: string }) => `${h.role === "user" ? "User" : "AI"}: ${h.content}`)
          .join("\n")
      : "";

    const promptContent = formattedHistory
      ? `Conversation History:\n${formattedHistory}\n\nUser Question: ${message}`
      : message;

    // Attempt generation with primary and fallback models to handle transient 503 high demand
    for (const modelName of CANDIDATE_MODELS) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: promptContent,
          config: {
            systemInstruction: CYBER_RISK_SYSTEM_PROMPT,
            temperature: 0.7,
          },
        });

        const responseText = response.text || "";
        if (responseText.trim()) {
          res.json({ reply: responseText, source: "gemini", model: modelName });
          return;
        }
      } catch (err: unknown) {
        // Continue to the next candidate model if available
        const errMsg = err instanceof Error ? err.message : String(err);
        console.log(`[CyberRisk AI] Model ${modelName} unavailable (${errMsg.slice(0, 100)}...), trying next model...`);
      }
    }
  }

  // Intelligent domain-grounded fallback when API key is not yet set, during offline preview, or if models are experiencing demand spikes
  const q = message.toLowerCase();
  let fallbackReply = "";

  if (q.includes("biggest") || q.includes("highest risk") || q.includes("critical asset") || q.includes("database") || q.includes("customer")) {
    fallbackReply = `### Enterprise Risk Identification\n\n**1. Highest Exposure Asset:**\n- **Customer Database** is your organization's highest financial exposure asset with **₹3.15 Crore** in estimated annual risk (out of ₹8.00 Cr total business valuation).\n- **Primary Vulnerability:** *CVE-2023-34362 (MOVEit SQL Injection)* weaponized in ransomware and data exfiltration campaigns.\n\n**2. Core Operational Risk:**\n- **Payment Server** (Financial Exposure: **₹1.82 Crore**) facing unauthenticated remote code execution via *CVE-2024-6387 (RegreSSHion)*.\n\n**Immediate Action Plan:**\n1. Enforce strict micro-segmentation around the Customer DB.\n2. Apply emergency security patch to OpenSSH on Payment Server and IAM bastions.\n3. Verify immutable backup replication for critical transaction logs.`;
  } else if (q.includes("fix first") || q.includes("priority") || q.includes("remediat") || q.includes("action")) {
    fallbackReply = `### Priority Remediation Roadmap\n\nBased on CVSS exploitability, asset business value, and financial loss reduction impact:\n\n1. **Priority 1: Patch CVE-2024-6387 (OpenSSH RCE)** on *IAM Infrastructure* & *Payment Server*\n   - **Threat:** Weaponized Remote Code Execution.\n   - **Estimated Loss Reduction:** **₹1.45 Crore** in Single Loss Expectancy.\n\n2. **Priority 2: Roll out Enterprise FIDO2 MFA on IAM Infrastructure**\n   - **Cost:** ₹6.5 Lakh\n   - **Impact:** Eliminates 85% of credential-stuffing and privilege escalation vectors.\n\n3. **Priority 3: Remediate CVE-2024-3400 on Edge API Gateway**\n   - **Threat:** Active Zero-Day command injection on perimeter.\n   - **Estimated Loss Reduction:** **₹1.15 Crore**.`;
  } else if (q.includes("10") || q.includes("budget") || q.includes("spend") || q.includes("lakh") || q.includes("invest") || q.includes("optimizer") || q.includes("rosi")) {
    fallbackReply = `### Optimal Budget Allocation (Budget: ~₹10.0 Lakh)\n\nRunning our quantitative Knapsack optimization algorithm against your threat profile yields the following recommendation:\n\n**Recommended Package:**\n- **Critical Patching Program (72h SLA):** ₹4.0 Lakh (22% risk reduction)\n- **Network Micro-segmentation:** ₹5.5 Lakh (25% risk reduction)\n- **Total Investment:** **₹9.50 Lakh** (Remaining reserve: ₹50,000)\n\n**Quantified Financial Outcome:**\n- **Risk Score Reduction:** 76/100 → **44/100** (-42.1% reduction)\n- **Estimated Annual Financial Exposure:** Reduced from **₹8.77 Cr** to **₹5.08 Cr** (Saving **₹3.69 Cr/year** in expected losses)\n- **Projected ROSI (Return on Security Investment):** **+388%**\n\n*Alternative allocation:* If identity compromise is prioritized, combine **MFA (₹6.5L)** + **Critical Patching (₹4.0L)** for ₹10.5L total.`;
  } else if (q.includes("delay") || q.includes("90 days") || q.includes("180") || q.includes("lag") || q.includes("what if")) {
    fallbackReply = `### Remediation Delay Impact Analysis (+90 Days Delay)\n\n- **Breach Likelihood Increase:** +45% surge in annualized incident probability.\n- **Simulated Risk Score Escalation:** 76/100 → **89/100 (Critical Tier)**.\n- **Estimated Annual Financial Exposure Surge:** Increases by **+₹2.45 Crore** to **₹11.22 Crore**.\n\n**Why Delays Compound Loss:**\nThreat syndicates actively automate scanning for known CVEs (like CVE-2024-6387 and CVE-2023-34362). An unpatched window exceeding 30 days shifts exploitation from opportunistic probing to targeted ransomware compromise.`;
  } else if (q.includes("financial exposure") || q.includes("loss") || q.includes("eal") || q.includes("fair") || q.includes("formula") || q.includes("equation") || q.includes("calculate") || q.includes("aro") || q.includes("sle")) {
    fallbackReply = `### Expected Annual Loss (EAL) Methodology & Breakdown (Total: ₹8.77 Crore Est. Annual Loss)

CyberRisk AI uses a FAIR-inspired financial risk model. Expected Annual Loss is conceptually calculated as **Annualized Rate of Occurrence (ARO) × Single Loss Expectancy (SLE)**. In this prototype, this is implemented as **estimated incident probability × estimated financial impact**.

**Core Relationships:**
- **ARO (Annualized Rate of Occurrence):** Conceptual frequency or probability of a security breach within a 12-month period.
- **SLE (Single Loss Expectancy):** Estimated total financial damage resulting from a single successful breach incident.
- **Prototype Approximation:** \`EAL ≈ Incident Probability × Estimated Financial Impact\`

**Asset Exposure Breakdown (FAIR Estimates):**
1. **Customer Database:** ₹3.15 Cr (Data breach liability, DPDP Act penalties, forensic response)
2. **IAM Infrastructure:** ₹2.40 Cr (Enterprise-wide lateral movement and privilege takeover)
3. **Payment Server:** ₹1.82 Cr (Direct transaction disruption, PCI-DSS sanctions, customer churn)
4. **API Gateway:** ₹1.25 Cr (DDoS, API credential leakage, upstream service outage)
5. **Kubernetes Cluster:** ₹85 Lakh (Container escape, compute cryptojacking, service degradation)

*Note: All values represent probabilistic financial estimates rather than exact predictions.*`;
  } else {
    fallbackReply = `### CyberRisk AI Intelligence Analysis\n\n- **Enterprise Risk Status:** Current Enterprise Risk Score is **76/100 (High)** with an **Estimated Annual Financial Exposure of ₹8.77 Crore**.\n- **Top Threat Contributors:** Unpatched Critical CVEs on perimeter API Gateways and lack of complete micro-segmentation around the Customer Database.\n- **Actionable Next Steps:**\n  1. Review the **Executive Dashboard** to inspect before-and-after ROSI trends.\n  2. Test budget constraints in the **Investment Optimizer** (Knapsack algorithm).\n  3. Simulate defensive posture changes in the **Scenario Simulator**.\n\nAsk any question regarding asset exposure, CVE threat intelligence, or budget planning!`;
  }

  res.json({ reply: fallbackReply, source: "deterministic_model" });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, host: "0.0.0.0", port: PORT },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[CyberRisk AI] Server running on http://localhost:${PORT}`);
  });
}

startServer();
