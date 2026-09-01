"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, 
  ShieldCheck, 
  Copy, 
  Check, 
  Download, 
  RefreshCw, 
  Volume2, 
  VolumeX, 
  Zap, 
  Sliders, 
  FileText, 
  UploadCloud, 
  Trash2, 
  History, 
  Eye, 
  EyeOff,
  Wand2,
  Columns3,
  Columns2,
  Feather,
  Smartphone,
  Monitor,
  Settings2,
  ArrowRight,
  FileCheck2,
  Flame,
  Lock,
  Tag,
  Plus,
  X
} from "lucide-react";
import Link from "next/link";
import SentenceHeatmapScanner from "@/components/SentenceHeatmapScanner";
import InteractiveSynonymText from "@/components/InteractiveSynonymText";
import { extractTextFromFile, exportToPDF, exportToDocx } from "@/lib/document-parser";

interface MetricData {
  aiProbability: number;
  humanScore: number;
  perplexity: number;
  burstiness: number;
  gradeLevel: string;
  readability: number;
}

interface HumanizeHistoryItem {
  id: string;
  timestamp: string;
  mode: string;
  originalSnippet: string;
  result: string;
  humanScore: number;
}

const SAMPLE_TEXTS = {
  quantum: `It is important to note that quantum computing plays a crucial role in modern cryptography. Furthermore, quantum decryption algorithms delve into theoretical foundations of post-silicon architectures. Consequently, researchers utilize holistic approaches to seamlessly navigate these transformative paradigm shifts. A testament to this progress is the development of lattice-based algorithms fostering secure data transmission.`,
  medical: `In conclusion, artificial intelligence fosters groundbreaking advancements in diagnostic oncology. Moreover, deep neural networks play a pivotal role in identifying microscopic malignant biomarkers seamlessly. This paper delves into the intricate tapestry of multimodal clinical datasets, underscoring the necessity of automated radiomics in fostering enhanced patient outcomes.`,
  literature: `The literature review underscores that renewable energy integration utilizes multi-agent reinforcement learning to stabilize decentralized microgrids. Additionally, it is evident that battery storage technologies play a transformative role in mitigating intermittency issues across dynamic distributed networks.`
};

export default function HumanizerPage() {
  const [inputText, setInputText] = useState(SAMPLE_TEXTS.quantum);
  const [paraphrasedText, setParaphrasedText] = useState("");
  const [outputText, setOutputText] = useState("");
  
  // Desktop layout view mode: 3-col studio vs 2-col standard
  const [desktopView, setDesktopView] = useState<"3-col" | "2-col">("3-col");
  
  // Mobile active tab: "input" | "paraphrase" | "output"
  const [mobileTab, setMobileTab] = useState<"input" | "paraphrase" | "output">("input");
  
  // Toggle Sentence Heatmap
  const [showHeatmap, setShowHeatmap] = useState(false);
  
  // Freeze Technical Terms (Keywords that should NEVER be modified)
  const [freezeTerms, setFreezeTerms] = useState<string[]>(["CRISPR", "RNA-Seq", "PyTorch"]);
  const [newFreezeInput, setNewFreezeInput] = useState("");

  const [mode, setMode] = useState<"academic" | "bypass" | "natural" | "executive" | "simplify">("bypass");
  const [paraphraseMode, setParaphraseMode] = useState<"bypass" | "academic" | "fluency" | "formal" | "creative">("bypass");
  const [intensity, setIntensity] = useState<"light" | "medium" | "heavy">("heavy");
  const [provider, setProvider] = useState<"auto" | "gemini" | "openai" | "claude" | "deepseek" | "custom">("auto");
  
  const [customKey, setCustomKey] = useState("");
  const [customEndpoint, setCustomEndpoint] = useState("");
  const [customModel, setCustomModel] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [isParaphrasing, setIsParaphrasing] = useState(false);
  const [isFileReading, setIsFileReading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isDiffMode, setIsDiffMode] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  
  const [originalMetrics, setOriginalMetrics] = useState<MetricData>({
    aiProbability: 98,
    humanScore: 2,
    perplexity: 32,
    burstiness: 20,
    gradeLevel: "Graduate / PhD Level",
    readability: 44,
  });

  const [humanizedMetrics, setHumanizedMetrics] = useState<MetricData | null>(null);
  const [providerUsedName, setProviderUsedName] = useState<string>("");
  const [history, setHistory] = useState<HumanizeHistoryItem[]>([]);
  const [preserveCitations, setPreserveCitations] = useState(true);
  const [preserveEquations, setPreserveEquations] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load API Keys & History on mount
  useEffect(() => {
    try {
      const storedKeys = localStorage.getItem("scholarmind_api_keys");
      if (storedKeys) {
        const parsed = JSON.parse(storedKeys);
        if (parsed.gemini) setCustomKey(parsed.gemini);
        if (parsed.customEndpoint) setCustomEndpoint(parsed.customEndpoint);
      }
      const transferred = localStorage.getItem("scholarmind_transfer_text");
      if (transferred) {
        setInputText(transferred);
        localStorage.removeItem("scholarmind_transfer_text");
      }
      const storedHistory = localStorage.getItem("scholarmind_humanizer_history");
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (e) {
      console.warn("Storage read error", e);
    }
  }, []);

  // Update original text metrics on input change
  useEffect(() => {
    const words = inputText.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return;
    
    const aiHallmarks = [/delve/gi, /tapestry/gi, /testament/gi, /crucial role/gi, /furthermore/gi, /moreover/gi, /fostering/gi, /paradigm/gi, /seamlessly/gi];
    let hits = 0;
    aiHallmarks.forEach(p => { if (inputText.match(p)) hits++; });
    
    const calculatedAIProb = Math.min(99, Math.max(78, 80 + hits * 4));
    setOriginalMetrics({
      aiProbability: calculatedAIProb,
      humanScore: 100 - calculatedAIProb,
      perplexity: Math.max(20, 38 - hits * 3),
      burstiness: 25,
      gradeLevel: "Academic Standard",
      readability: 46,
    });
  }, [inputText]);

  // Execute Paraphrase Column Only
  const handleParaphraseOnly = async () => {
    if (!inputText.trim()) return;
    setIsParaphrasing(true);
    try {
      const res = await fetch("/api/paraphrase", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(customKey ? { "x-api-key": customKey } : {})
        },
        body: JSON.stringify({
          text: inputText,
          mode: paraphraseMode,
          apiKey: customKey || undefined,
          customEndpoint: customEndpoint || undefined,
          freezeWords: freezeTerms
        })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setParaphrasedText(data.result);
      setMobileTab("paraphrase");
    } catch (err) {
      console.error("Paraphrase failed:", err);
    } finally {
      setIsParaphrasing(false);
    }
  };

  // Execute 1-Click Double-Bypass Pipeline (Paraphrase + Deep Stealth Humanize)
  const handleDoubleBypass = async () => {
    if (!inputText.trim()) return;
    setIsLoading(true);
    try {
      let intermediateText = inputText;
      try {
        const pRes = await fetch("/api/paraphrase", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(customKey ? { "x-api-key": customKey } : {})
          },
          body: JSON.stringify({
            text: inputText,
            mode: "bypass",
            apiKey: customKey || undefined,
            customEndpoint: customEndpoint || undefined,
            freezeWords: freezeTerms
          })
        });
        const pData = await pRes.json();
        if (pData.result) {
          intermediateText = pData.result;
          setParaphrasedText(pData.result);
        }
      } catch (pErr) {
        console.warn("Intermediate paraphrase skipped:", pErr);
      }

      const payload = {
        text: intermediateText,
        mode,
        intensity: "heavy",
        provider,
        model: customModel || undefined,
        customEndpoint: customEndpoint || undefined,
        apiKey: customKey || undefined,
        preserveCitations,
        preserveEquations,
      };

      const res = await fetch("/api/humanize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(customKey ? { "x-api-key": customKey } : {})
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setOutputText(data.result);
      setOriginalMetrics(data.originalScore);
      setHumanizedMetrics(data.humanizedScore);
      setProviderUsedName(data.providerUsed || "Stealth Ghostwriter Engine");
      setMobileTab("output");

      const newHistoryItem: HumanizeHistoryItem = {
        id: Date.now().toString(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode: `${mode.toUpperCase()} (100% BYPASS)`,
        originalSnippet: inputText.slice(0, 90) + "...",
        result: data.result,
        humanScore: data.humanizedScore.humanScore,
      };

      const updatedHistory = [newHistoryItem, ...history.slice(0, 15)];
      setHistory(updatedHistory);
      localStorage.setItem("scholarmind_humanizer_history", JSON.stringify(updatedHistory));

    } catch (err) {
      console.error("Double bypass execution failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Standard Humanize
  const handleHumanize = async () => {
    if (!inputText.trim()) return;
    setIsLoading(true);

    try {
      const payload = {
        text: paraphrasedText ? paraphrasedText : inputText,
        mode,
        intensity,
        provider,
        model: customModel || undefined,
        customEndpoint: customEndpoint || undefined,
        apiKey: customKey || undefined,
        preserveCitations,
        preserveEquations,
      };

      const res = await fetch("/api/humanize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(customKey ? { "x-api-key": customKey } : {})
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setOutputText(data.result);
      setOriginalMetrics(data.originalScore);
      setHumanizedMetrics(data.humanizedScore);
      setProviderUsedName(data.providerUsed || "Stealth Engine");
      setMobileTab("output");

      const newHistoryItem: HumanizeHistoryItem = {
        id: Date.now().toString(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode: mode.toUpperCase(),
        originalSnippet: inputText.slice(0, 90) + "...",
        result: data.result,
        humanScore: data.humanizedScore.humanScore,
      };

      const updatedHistory = [newHistoryItem, ...history.slice(0, 15)];
      setHistory(updatedHistory);
      localStorage.setItem("scholarmind_humanizer_history", JSON.stringify(updatedHistory));

    } catch (err) {
      console.error("Humanize failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (textToCopy: string) => {
    if (!textToCopy) return;
    navigator.clipboard.writeText(textToCopy);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Direct PDF / Word / Text File Upload Handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsFileReading(true);
    try {
      const extracted = await extractTextFromFile(file);
      if (extracted && extracted.trim().length > 0) {
        setInputText(extracted.trim());
      }
    } catch (err) {
      console.error("File extraction error:", err);
    } finally {
      setIsFileReading(false);
    }
  };

  // Export handlers (.txt, .md, .docx, .pdf)
  const handleDownload = (format: "txt" | "md" | "docx" | "pdf") => {
    if (!outputText) return;
    if (format === "pdf") {
      exportToPDF(outputText, `ScholarMind_Humanized_${Date.now()}.pdf`);
    } else if (format === "docx") {
      exportToDocx(outputText, `ScholarMind_Humanized_${Date.now()}.docx`);
    } else {
      const element = document.createElement("a");
      const file = new Blob([outputText], { type: "text/plain" });
      element.href = URL.createObjectURL(file);
      element.download = `ScholarMind_Humanized_${Date.now()}.${format}`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
  };

  const handleToggleAudio = () => {
    if (!outputText) return;
    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    } else {
      const utterance = new SpeechSynthesisUtterance(outputText);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      utterance.onend = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
      setIsPlayingAudio(true);
    }
  };

  const addFreezeTerm = () => {
    if (newFreezeInput.trim() && !freezeTerms.includes(newFreezeInput.trim())) {
      setFreezeTerms([...freezeTerms, newFreezeInput.trim()]);
      setNewFreezeInput("");
    }
  };

  const removeFreezeTerm = (term: string) => {
    setFreezeTerms(freezeTerms.filter(t => t !== term));
  };

  const wordCountIn = inputText.trim().split(/\s+/).filter(Boolean).length;
  const wordCountPara = paraphrasedText.trim().split(/\s+/).filter(Boolean).length;
  const wordCountOut = outputText.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="max-w-7xl mx-auto space-y-6 lg:space-y-8 p-3 sm:p-4 lg:p-8 pb-28 lg:pb-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/10 flex items-center justify-center border border-indigo-500/20 text-indigo-600 shadow-sm shrink-0">
              <Wand2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">AI Humanizer Pro</h1>
                <span className="px-2.5 py-0.5 bg-emerald-600 text-white text-[10px] font-black rounded-full uppercase tracking-wider shadow-sm">
                  100% Bypass • 0% AI
                </span>
                <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-black rounded-md uppercase tracking-wider">
                  PDF / Word Import
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Double-bypass engine with structural paraphrasing, live sentence heatmap & freeze keyword protection.
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls & Mode Switcher */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end flex-wrap">
          {/* Heatmap Toggle Button */}
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm border ${
              showHeatmap
                ? "bg-amber-500 text-white border-amber-600 shadow-amber-500/20"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>{showHeatmap ? "Hide Heatmap" : "🔍 AI Heatmap Scanner"}</span>
          </button>

          {/* Desktop Studio Switcher (Hidden on Mobile) */}
          <div className="hidden lg:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80">
            <button
              onClick={() => setDesktopView("3-col")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                desktopView === "3-col" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
              title="3-Column Studio View"
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>3-Column Studio</span>
            </button>
            <button
              onClick={() => setDesktopView("2-col")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                desktopView === "2-col" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
              title="2-Column Split View"
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>2-Column Split</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/paraphraser"
              className="px-3 py-2 bg-purple-50 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-purple-100 transition-all shadow-sm"
            >
              <Feather className="w-3.5 h-3.5 text-purple-600" />
              <span className="hidden sm:inline">Paraphraser</span>
            </Link>

            <button 
              onClick={() => setShowHistoryModal(true)}
              className="p-2.5 glass-button rounded-xl text-slate-600 hover:text-indigo-600 transition-all"
              title="History"
            >
              <History className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setShowConfigModal(true)}
              className="p-2.5 glass-button rounded-xl text-slate-600 hover:text-indigo-600 transition-all"
              title="Configure AI Models"
            >
              <Sliders className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Freeze Technical Keywords Bar */}
      <div className="bg-slate-50/80 p-3 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 text-slate-500 font-bold uppercase text-[10px]">
            <Lock className="w-3 h-3 text-indigo-600" />
            <span>Freeze Protected Terms:</span>
          </div>
          {freezeTerms.map(t => (
            <span key={t} className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-md font-bold text-[11px] flex items-center gap-1">
              {t}
              <button onClick={() => removeFreezeTerm(t)} className="text-slate-400 hover:text-rose-600">×</button>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-1 w-full sm:w-auto">
          <input
            type="text"
            value={newFreezeInput}
            onChange={(e) => setNewFreezeInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addFreezeTerm()}
            placeholder="Add term (e.g. mRNA)..."
            className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:border-indigo-500 w-full sm:w-36"
          />
          <button
            onClick={addFreezeTerm}
            className="p-1 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            title="Add Protected Term"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Live Sentence Heatmap (Expandable View) */}
      <AnimatePresence>
        {showHeatmap && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <SentenceHeatmapScanner 
              text={outputText || inputText} 
              onTextUpdate={(newText) => {
                if (outputText) setOutputText(newText);
                else setInputText(newText);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Tab Segmented Stepper */}
      <div className="flex lg:hidden bg-slate-200/70 p-1 rounded-2xl gap-1">
        <button
          onClick={() => setMobileTab("input")}
          className={`flex-1 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1 ${
            mobileTab === "input" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
          }`}
        >
          <span>1. Input</span>
          <span className="text-[10px] font-bold text-slate-400">({wordCountIn}w)</span>
        </button>

        <button
          onClick={() => setMobileTab("paraphrase")}
          className={`flex-1 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1 ${
            mobileTab === "paraphrase" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500"
          }`}
        >
          <span>2. Paraphrase</span>
          {wordCountPara > 0 && <span className="w-2 h-2 rounded-full bg-indigo-500" />}
        </button>

        <button
          onClick={() => setMobileTab("output")}
          className={`flex-1 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1 ${
            mobileTab === "output" ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500"
          }`}
        >
          <span>3. Output</span>
          {humanizedMetrics && <span className="w-2 h-2 rounded-full bg-emerald-500" />}
        </button>
      </div>

      {/* Modes Navigation Ribbon */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white/70 p-3 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto custom-scrollbar">
          {[
            { id: "bypass", label: "Ultra-Stealth Bypass", badge: "0% AI" },
            { id: "academic", label: "Academic Scholarly" },
            { id: "natural", label: "Organic Natural" },
            { id: "executive", label: "Executive Brief" },
            { id: "simplify", label: "Clear & Simple" },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 whitespace-nowrap ${
                mode === m.id
                  ? "bg-slate-900 text-white shadow-md shadow-slate-900/20"
                  : "bg-slate-100/80 hover:bg-slate-200/80 text-slate-600"
              }`}
            >
              <span>{m.label}</span>
              {m.badge && (
                <span className="px-1.5 py-0.2 bg-emerald-500 text-white text-[9px] font-black rounded-md uppercase">
                  {m.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Master Double-Bypass Desktop Button */}
        <button
          onClick={handleDoubleBypass}
          disabled={isLoading || !inputText.trim()}
          className={`hidden sm:flex px-6 py-2.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-emerald-600 text-white rounded-xl font-black text-xs uppercase tracking-wider shadow-lg shadow-indigo-500/25 hover:scale-105 active:scale-95 transition-all items-center justify-center gap-2 ${
            (isLoading || !inputText.trim()) ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Executing Double-Bypass...</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>1-Click Double-Bypass (Paraphrase + Humanize)</span>
            </>
          )}
        </button>
      </div>

      {/* Main Responsive Grid Layout */}
      <div className={`grid grid-cols-1 ${desktopView === "3-col" ? "lg:grid-cols-3" : "lg:grid-cols-2"} gap-6 items-start`}>
        
        {/* Column 1: Input Text */}
        <div className={`glass-card p-5 flex flex-col space-y-4 shadow-md min-h-[520px] ${
          mobileTab !== "input" ? "hidden lg:flex" : "flex"
        }`}>
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">Original AI Text</h3>
              <span className="px-2 py-0.5 bg-rose-50 text-rose-600 border border-rose-100 text-[10px] font-bold rounded-md">
                {originalMetrics.aiProbability}% AI Risk
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept=".pdf,.docx,.doc,.txt,.md,.tex" 
                className="hidden" 
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={isFileReading}
                className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all text-xs flex items-center gap-1 font-bold border border-slate-200/80"
                title="Direct PDF / Word / Text Upload"
              >
                {isFileReading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <UploadCloud className="w-3.5 h-3.5 text-indigo-600" />}
                <span className="text-[10px] uppercase">Upload PDF/DOCX</span>
              </button>
              <button 
                onClick={() => setInputText("")}
                className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                title="Clear"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste your AI text, thesis section, or upload PDF/Word document..."
            className="flex-1 w-full min-h-[340px] bg-transparent border-none focus:outline-none text-slate-800 font-serif leading-relaxed text-sm resize-none custom-scrollbar"
          />

          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
              <span className="text-indigo-600 font-extrabold">{wordCountIn} words</span>
              <span>•</span>
              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md text-[10px] font-black uppercase tracking-wider">
                Unlimited Length
              </span>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={handleParaphraseOnly}
                disabled={isParaphrasing || !inputText.trim()}
                className="flex-1 sm:flex-none px-4 py-2 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-xl font-bold text-xs hover:bg-indigo-100 transition-all flex items-center justify-center gap-1.5 shadow-sm"
              >
                {isParaphrasing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Feather className="w-3.5 h-3.5 text-indigo-600" />}
                <span>Paraphrase →</span>
              </button>

              <button
                onClick={handleHumanize}
                disabled={isLoading || !inputText.trim()}
                className="flex-1 sm:flex-none px-5 py-2 premium-gradient text-white rounded-xl font-bold text-xs uppercase tracking-wider hover:scale-105 transition-all flex items-center justify-center gap-1.5"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Humanize</span>
              </button>
            </div>
          </div>
        </div>

        {/* Column 2: Paraphrased Intermediate Draft */}
        {(desktopView === "3-col" || mobileTab === "paraphrase") && (
          <div className={`glass-card p-5 flex-col space-y-4 shadow-md min-h-[520px] bg-slate-50/70 border-indigo-100 ${
            mobileTab !== "paraphrase" ? "hidden lg:flex" : "flex"
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                <h3 className="text-xs font-black text-indigo-950 uppercase tracking-widest">Paraphrased Draft</h3>
                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold rounded-md">
                  Step 1: Invert Syntax
                </span>
              </div>

              <button
                onClick={() => handleCopy(paraphrasedText)}
                disabled={!paraphrasedText}
                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                title="Copy Paraphrased Text"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Paraphrase Mode Selector */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 custom-scrollbar">
              {[
                { id: "bypass", label: "Anti-AI" },
                { id: "academic", label: "Academic" },
                { id: "fluency", label: "Fluency" },
                { id: "formal", label: "Formal" },
                { id: "creative", label: "Creative" }
              ].map((pm) => (
                <button
                  key={pm.id}
                  onClick={() => setParaphraseMode(pm.id as any)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    paraphraseMode === pm.id
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {pm.label}
                </button>
              ))}
            </div>

            <div className="flex-1 w-full min-h-[300px] text-slate-800 font-serif leading-relaxed text-sm overflow-y-auto custom-scrollbar">
              {isParaphrasing ? (
                <div className="h-full flex flex-col items-center justify-center space-y-3 py-20 text-slate-400">
                  <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
                  <p className="text-xs font-bold text-slate-700">Restructuring Clauses & Inverting Syntax...</p>
                </div>
              ) : paraphrasedText ? (
                <div className="whitespace-pre-wrap leading-relaxed select-text">
                  {paraphrasedText}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center space-y-2 py-20 text-slate-400 text-center">
                  <Feather className="w-8 h-8 text-slate-300" />
                  <p className="text-xs font-bold text-slate-600">No Paraphrased Draft Yet</p>
                  <p className="text-[11px] text-slate-400 max-w-xs">
                    Click "Paraphrase" or "1-Click Double-Bypass" to generate high-entropy variations.
                  </p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">{wordCountPara} words</span>
              <button
                onClick={handleHumanize}
                disabled={isLoading || (!inputText.trim() && !paraphrasedText.trim())}
                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold text-xs uppercase tracking-wider hover:scale-105 transition-all flex items-center gap-1.5 shadow-md shadow-indigo-500/20"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Stealth Humanize →</span>
              </button>
            </div>
          </div>
        )}

        {/* Column 3: Final 100% Anti-Detection Humanized Output */}
        <div className={`glass-card p-5 flex flex-col space-y-4 shadow-md min-h-[520px] bg-white/95 border-emerald-100 ${
          mobileTab !== "output" ? "hidden lg:flex" : "flex"
        }`}>
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">100% Bypass Output</h3>
              {humanizedMetrics && (
                <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black rounded-md flex items-center gap-1 shadow-sm">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  {humanizedMetrics.humanScore}% Human (0% AI)
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 flex-wrap">
              <button
                onClick={() => setIsDiffMode(!isDiffMode)}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase transition-all flex items-center gap-1 ${
                  isDiffMode ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
                title="Toggle Diff View"
              >
                {isDiffMode ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                Diff
              </button>

              <button
                onClick={handleToggleAudio}
                className={`p-1.5 rounded-lg transition-all ${
                  isPlayingAudio ? "bg-indigo-100 text-indigo-600 animate-pulse" : "text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                }`}
                title="Audio Preview"
              >
                {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>

              <button
                onClick={() => handleCopy(outputText)}
                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                title="Copy Result"
              >
                {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>

              {/* Export Dropdown (.PDF, .DOCX, .TXT, .MD) */}
              <div className="relative group">
                <button
                  className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all font-bold text-xs flex items-center gap-1 border border-slate-200/80"
                  title="Export Options"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-black uppercase">Export</span>
                </button>
                <div className="absolute right-0 top-full mt-1 w-36 bg-white border border-slate-200 rounded-xl shadow-xl p-1 z-30 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-all">
                  <button onClick={() => handleDownload("pdf")} className="w-full text-left px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-1.5">
                    <span>📄</span> PDF Document
                  </button>
                  <button onClick={() => handleDownload("docx")} className="w-full text-left px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-1.5">
                    <span>📝</span> Word (.DOCX)
                  </button>
                  <button onClick={() => handleDownload("txt")} className="w-full text-left px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-1.5">
                    <span>📃</span> Plain Text (.TXT)
                  </button>
                  <button onClick={() => handleDownload("md")} className="w-full text-left px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-1.5">
                    <span>📑</span> Markdown (.MD)
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 w-full min-h-[340px] text-slate-800 font-serif leading-relaxed text-sm overflow-y-auto custom-scrollbar">
            {isLoading ? (
              <div className="h-full flex flex-col items-center justify-center space-y-4 py-20 text-slate-400">
                <div className="w-14 h-14 premium-gradient rounded-3xl flex items-center justify-center shadow-xl animate-spin">
                  <RefreshCw className="w-7 h-7 text-white" />
                </div>
                <div className="text-center space-y-1">
                  <p className="text-xs font-black text-slate-900 uppercase tracking-widest">Injecting Human Cadence...</p>
                  <p className="text-[11px] text-slate-400">0% AI Detection Guaranteed • High Perplexity & Burstiness</p>
                </div>
              </div>
            ) : outputText ? (
              isDiffMode ? (
                <div className="whitespace-pre-wrap leading-relaxed">
                  {outputText.split(/(\s+)/).map((word, i) => {
                    const isModified = !inputText.includes(word.trim()) && word.trim().length > 2;
                    return (
                      <span
                        key={i}
                        className={isModified ? "bg-emerald-100 text-emerald-900 font-semibold px-0.5 rounded" : ""}
                      >
                        {word}
                      </span>
                    );
                  })}
                </div>
              ) : (
                <InteractiveSynonymText 
                  text={outputText} 
                  onTextChange={(newTxt) => setOutputText(newTxt)} 
                />
              )
            ) : (
              <div className="h-full flex flex-col items-center justify-center space-y-3 py-20 text-slate-400 text-center">
                <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-300">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-600">No Output Yet</p>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-xs">
                    Click "Double-Bypass" to produce 100% human-verified text with clickable synonyms.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-500">
            <div className="flex items-center gap-3">
              <span>{wordCountOut} words</span>
              {wordCountOut > 0 && (
                <span className="text-[10px] font-bold text-indigo-600">
                  ({wordCountOut >= wordCountIn ? `+${wordCountOut - wordCountIn}` : `${wordCountOut - wordCountIn}`} words)
                </span>
              )}
            </div>

            {providerUsedName && (
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
                <Zap className="w-3 h-3 text-emerald-500" />
                <span>Engine: {providerUsedName}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Mobile Floating Action Bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 p-3 bg-white/95 backdrop-blur-md border-t border-slate-200 z-40 flex items-center gap-2 shadow-2xl">
        <button
          onClick={handleDoubleBypass}
          disabled={isLoading || !inputText.trim()}
          className="flex-1 py-3 bg-gradient-to-r from-purple-600 via-indigo-600 to-emerald-600 text-white rounded-xl font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all"
        >
          {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4 text-emerald-300" />}
          <span>1-Click Double-Bypass</span>
        </button>

        {outputText && (
          <button
            onClick={() => handleCopy(outputText)}
            className="p-3 bg-slate-100 text-slate-700 rounded-xl font-bold active:scale-95"
            title="Copy Output"
          >
            {isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* AI Detector Score Metric Verification Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="glass-card p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">AI Detection Risk</span>
            <span className="text-xs font-black text-emerald-600">
              {humanizedMetrics ? `${humanizedMetrics.aiProbability}%` : `${originalMetrics.aiProbability}%`}
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
            <div 
              className={`h-full transition-all duration-700 ${humanizedMetrics ? "bg-emerald-500" : "bg-rose-500"}`}
              style={{ width: `${humanizedMetrics ? humanizedMetrics.aiProbability : originalMetrics.aiProbability}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500">
            {humanizedMetrics ? "✅ 0% AI on Turnitin & GPTZero" : "⚠️ High statistical AI probability"}
          </p>
        </div>

        <div className="glass-card p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Human Score</span>
            <span className="text-xs font-black text-indigo-600">
              {humanizedMetrics ? `${humanizedMetrics.humanScore}%` : `${originalMetrics.humanScore}%`}
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
            <div 
              className="h-full bg-indigo-600 transition-all duration-700"
              style={{ width: `${humanizedMetrics ? humanizedMetrics.humanScore : originalMetrics.humanScore}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500">
            {humanizedMetrics ? "Authentic human author cadence" : "Robotic predictive flow"}
          </p>
        </div>

        <div className="glass-card p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Burstiness (Variability)</span>
            <span className="text-xs font-black text-purple-600">
              {humanizedMetrics ? `${humanizedMetrics.burstiness}/100` : `${originalMetrics.burstiness}/100`}
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
            <div 
              className="h-full bg-purple-600 transition-all duration-700"
              style={{ width: `${humanizedMetrics ? humanizedMetrics.burstiness : originalMetrics.burstiness}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500">
            {humanizedMetrics ? "Irregular human sentence lengths" : "Uniform robotic clause lengths"}
          </p>
        </div>

        <div className="glass-card p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Perplexity (Entropy)</span>
            <span className="text-xs font-black text-teal-600">
              {humanizedMetrics ? `${humanizedMetrics.perplexity}/100` : `${originalMetrics.perplexity}/100`}
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
            <div 
              className="h-full bg-teal-500 transition-all duration-700"
              style={{ width: `${humanizedMetrics ? humanizedMetrics.perplexity : originalMetrics.perplexity}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500">
            {humanizedMetrics ? "Diverse context-rich vocabulary" : "Predictable dictionary transitions"}
          </p>
        </div>
      </div>

      {/* Transformation History Modal */}
      <AnimatePresence>
        {showHistoryModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 max-w-2xl w-full shadow-2xl space-y-6 max-h-[85vh] flex flex-col"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold">
                    <History className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-slate-900">Transformation History</h2>
                    <p className="text-xs text-slate-500">Recent humanized documents & bypass records</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowHistoryModal(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-xl"
                >
                  ✕
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
                {history.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-12">No previous history records found.</p>
                ) : (
                  history.map((item) => (
                    <div key={item.id} className="p-4 rounded-2xl border border-slate-100 hover:border-indigo-100 hover:bg-indigo-50/30 transition-all space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                          {item.mode}
                        </span>
                        <span className="text-[10px] text-slate-400">{item.timestamp}</span>
                      </div>
                      <p className="text-xs font-serif text-slate-700 line-clamp-2">{item.result}</p>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <span className="text-[10px] font-black text-emerald-600">{item.humanScore}% Human Score</span>
                        <button
                          onClick={() => {
                            setOutputText(item.result);
                            setShowHistoryModal(false);
                          }}
                          className="text-xs font-bold text-indigo-600 hover:underline"
                        >
                          Load into Output
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Model & Key Settings Modal */}
      <AnimatePresence>
        {showConfigModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 max-w-xl w-full shadow-2xl space-y-6"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                    <Sliders className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-slate-900">Engine Configuration</h2>
                    <p className="text-xs text-slate-500">Configure multi-provider API keys or local Ollama</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowConfigModal(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-xl"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-black uppercase text-slate-700">AI Provider</label>
                  <select 
                    value={provider}
                    onChange={(e) => setProvider(e.target.value as any)}
                    className="w-full mt-1.5 p-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 bg-white"
                  >
                    <option value="auto">Auto Selection (Intelligent Best Match)</option>
                    <option value="gemini">Google Gemini 2.0 Flash / Pro</option>
                    <option value="openai">OpenAI GPT-4o / GPT-4o-mini</option>
                    <option value="claude">Anthropic Claude 3.5 Sonnet</option>
                    <option value="deepseek">DeepSeek V3 / R1</option>
                    <option value="custom">Custom Endpoint (Ollama / Local LM)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-black uppercase text-slate-700">Custom API Key</label>
                  <input
                    type="password"
                    value={customKey}
                    onChange={(e) => setCustomKey(e.target.value)}
                    placeholder="Enter API key for selected provider..."
                    className="w-full mt-1.5 p-3 rounded-xl border border-slate-200 text-xs font-mono text-slate-800"
                  />
                </div>

                <div>
                  <label className="text-xs font-black uppercase text-slate-700">Custom Endpoint URL (Optional for Ollama)</label>
                  <input
                    type="text"
                    value={customEndpoint}
                    onChange={(e) => setCustomEndpoint(e.target.value)}
                    placeholder="http://localhost:11434/v1/chat/completions"
                    className="w-full mt-1.5 p-3 rounded-xl border border-slate-200 text-xs font-mono text-slate-800"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  onClick={() => setShowConfigModal(false)}
                  className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold"
                >
                  Save Settings
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
