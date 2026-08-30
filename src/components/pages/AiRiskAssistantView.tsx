import React, { useState, useRef, useEffect } from "react";
import { useCyberRisk } from "../../context/CyberRiskContext";
import { ChatMessage } from "../../types";
import { generateAiRiskResponse } from "../../utils/aiRiskEngine";
import {
  Sparkles,
  Send,
  Bot,
  User,
  Copy,
  Check,
  RotateCcw,
  ShieldAlert,
  HelpCircle,
  Zap,
  TrendingUp,
} from "lucide-react";

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "msg-1",
    role: "assistant",
    content: `**Risk Finding:**
Welcome to **CyberRisk AI Advisor**. Your organization's current Enterprise Risk Score is **76/100 (Critical)** with **₹8.77 Crore** in estimated baseline annual financial exposure.

**Why It Matters:**
I am your enterprise cyber risk quantification and security investment assistant. I evaluate active CVE vectors across all assets, calculate probabilistic financial loss exposures (**FAIR EAL**), and recommend mathematically optimal security investments in **Indian Rupees (₹)**.

**Recommended Action:**
Click one of the Quick Prompts above or type any question below regarding assets, vulnerabilities, or budget spending.

**Estimated Impact:**
Real-time actuarial analysis with 100% data consistency across your active environment.`,
    timestamp: "Just now",
  },
];

const SUGGESTED_PROMPTS = [
  "What is our biggest cyber risk?",
  "What should we fix first?",
  "How should we spend ₹10 lakh?",
  "Which asset has the highest financial exposure?",
  "Explain Expected Annual Loss calculation",
];

export const AiRiskAssistantView: React.FC = () => {
  const {
    currentRiskScore,
    currentFinancialExposureINR,
    baselineRiskScore,
    baselineFinancialExposureINR,
    assets,
    vulnerabilities,
    investments,
    scenarioParams,
  } = useCyberRisk();

  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = (textToSend?: string) => {
    const query = textToSend || inputMessage.trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage("");
    setIsLoading(true);

    // Smooth realistic generation delay for responsive high-tech feel
    setTimeout(() => {
      const replyContent = generateAiRiskResponse(query, {
        currentRiskScore,
        currentFinancialExposureINR,
        baselineRiskScore,
        baselineFinancialExposureINR,
        assets,
        vulnerabilities,
        investments,
        scenarioParams,
      });

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: replyContent,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setIsLoading(false);
    }, 320);
  };

  const handleReset = () => {
    setMessages(INITIAL_MESSAGES);
    setInputMessage("");
    setIsLoading(false);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const renderFormattedMarkdown = (content: string) => {
    const lines = content.split("\n");
    return (
      <div className="space-y-2 text-xs leading-relaxed">
        {lines.map((line, idx) => {
          // Section Headers
          if (line.startsWith("**Risk Finding:**") || line.startsWith("Risk Finding:")) {
            const cleanText = line.replace(/^\*\*Risk Finding:\*\*\s*|^Risk Finding:\s*/, "");
            return (
              <div key={idx} className="mt-2.5 mb-1">
                <div className="flex items-center gap-1.5 text-rose-400 font-bold uppercase tracking-wider text-[11px] mb-0.5">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Risk Finding</span>
                </div>
                {cleanText && (
                  <p
                    className="text-slate-200"
                    dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(cleanText) }}
                  />
                )}
              </div>
            );
          }

          if (line.startsWith("**Why It Matters:**") || line.startsWith("Why It Matters:")) {
            const cleanText = line.replace(/^\*\*Why It Matters:\*\*\s*|^Why It Matters:\s*/, "");
            return (
              <div key={idx} className="mt-2.5 mb-1">
                <div className="flex items-center gap-1.5 text-amber-400 font-bold uppercase tracking-wider text-[11px] mb-0.5">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Why It Matters</span>
                </div>
                {cleanText && (
                  <p
                    className="text-slate-200"
                    dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(cleanText) }}
                  />
                )}
              </div>
            );
          }

          if (line.startsWith("**Recommended Action:**") || line.startsWith("Recommended Action:")) {
            const cleanText = line.replace(/^\*\*Recommended Action:\*\*\s*|^Recommended Action:\s*/, "");
            return (
              <div key={idx} className="mt-2.5 mb-1">
                <div className="flex items-center gap-1.5 text-cyan-400 font-bold uppercase tracking-wider text-[11px] mb-0.5">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Recommended Action</span>
                </div>
                {cleanText && (
                  <p
                    className="text-slate-200"
                    dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(cleanText) }}
                  />
                )}
              </div>
            );
          }

          if (line.startsWith("**Estimated Impact:**") || line.startsWith("Estimated Impact:")) {
            const cleanText = line.replace(/^\*\*Estimated Impact:\*\*\s*|^Estimated Impact:\s*/, "");
            return (
              <div key={idx} className="mt-2.5 mb-1">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold uppercase tracking-wider text-[11px] mb-0.5">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Estimated Impact</span>
                </div>
                {cleanText && (
                  <p
                    className="text-slate-200"
                    dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(cleanText) }}
                  />
                )}
              </div>
            );
          }

          if (line.startsWith("### ")) {
            return (
              <h4 key={idx} className="text-sm font-bold text-cyan-300 mt-3 mb-1 border-b border-slate-800 pb-1">
                {line.replace("### ", "")}
              </h4>
            );
          }

          if (line.startsWith("## ")) {
            return (
              <h3 key={idx} className="text-base font-bold text-slate-100 mt-3 mb-1">
                {line.replace("## ", "")}
              </h3>
            );
          }

          if (line.startsWith("- ") || line.startsWith("* ")) {
            const clean = line.substring(2);
            return (
              <div key={idx} className="flex items-start gap-2 ml-2">
                <span className="text-cyan-400 mt-1">&bull;</span>
                <span dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(clean) }} />
              </div>
            );
          }

          if (line.trim().match(/^\d+\.\s/)) {
            const clean = line.replace(/^\d+\.\s/, "");
            const match = line.match(/^(\d+)\./);
            const num = match ? match[1] : "1";
            return (
              <div key={idx} className="flex items-start gap-2 ml-2">
                <span className="font-mono text-cyan-400 font-bold">{num}.</span>
                <span dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(clean) }} />
              </div>
            );
          }

          if (!line.trim()) {
            return <div key={idx} className="h-1.5" />;
          }

          return (
            <p key={idx} dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(line) }} />
          );
        })}
      </div>
    );
  };

  const formatInlineMarkdown = (text: string): string => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-slate-100 font-bold">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em class="text-cyan-200">$1</em>')
      .replace(/`([^`]+)`/g, '<code class="bg-slate-950 text-cyan-300 px-1 py-0.5 rounded font-mono text-[11px] border border-slate-800">$1</code>');
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      {/* Assistant Header */}
      <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 p-0.5 shadow-md shadow-cyan-500/20 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Bot className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-100">CyberRisk AI Intelligence Advisor</h3>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                FAIR Model Engine
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Context: 6 Assets &bull; 6 CVEs &bull; ₹8.77 Cr Baseline Exposure</p>
          </div>
        </div>

        <button
          onClick={handleReset}
          title="Reset conversation"
          className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Suggested Prompt Chips */}
      <div className="bg-slate-950/60 p-2.5 px-4 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto select-none">
        <span className="text-[10px] uppercase font-bold text-slate-400 whitespace-nowrap flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-cyan-400" /> Quick Prompts:
        </span>
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            onClick={() => handleSendMessage(prompt)}
            disabled={isLoading}
            className="text-[11px] bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 border border-slate-800 px-3 py-1 rounded-full whitespace-nowrap transition-all cursor-pointer shrink-0 disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-5 overflow-y-auto space-y-4">
        {messages.map((msg) => {
          const isUser = msg.role === "user";

          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-500/40 flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-cyan-400" />
                </div>
              )}

              <div
                className={`max-w-2xl rounded-2xl p-4 transition-all relative group ${
                  isUser
                    ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-tr-none shadow-md shadow-cyan-600/10 text-xs"
                    : "bg-slate-950/90 border border-slate-800 text-slate-200 rounded-tl-none shadow-md"
                }`}
              >
                {/* Content */}
                {isUser ? (
                  <p className="whitespace-pre-wrap font-medium">{msg.content}</p>
                ) : (
                  <div className="relative">
                    {renderFormattedMarkdown(msg.content)}

                    {/* Copy button */}
                    <button
                      onClick={() => copyToClipboard(msg.content, msg.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-1 -right-1 p-1 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded border border-slate-700 cursor-pointer"
                      title="Copy response"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                )}

                <div
                  className={`text-[9px] mt-2 font-mono ${
                    isUser ? "text-cyan-200 text-right" : "text-slate-400"
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 mt-1">
                  <User className="w-4 h-4 text-slate-300" />
                </div>
              )}
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex gap-3 justify-start items-center">
            <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-500/40 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-cyan-400 animate-pulse" />
            </div>
            <div className="bg-slate-950/90 border border-slate-800 rounded-2xl rounded-tl-none p-3.5 px-5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce"></span>
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.4s]"></span>
              <span className="text-xs text-slate-400 ml-2 font-mono">Quantifying risk vectors...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box Footer */}
      <div className="bg-slate-950 p-4 border-t border-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Ask about CVEs, asset exposures, optimal ₹ budget spend, or risk formulas..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={isLoading}
            className="flex-1 bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-3 text-xs text-slate-200 placeholder-slate-400 focus:outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={isLoading || !inputMessage.trim()}
            className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-bold px-4 py-3 rounded-xl text-xs transition-all shadow-md shadow-cyan-500/20 cursor-pointer disabled:cursor-not-allowed flex items-center gap-1.5 shrink-0"
          >
            <span>Analyze</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
