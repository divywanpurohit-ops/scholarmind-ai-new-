"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { 
  Sparkles, 
  Copy, 
  Check, 
  Download, 
  RefreshCw, 
  Volume2, 
  VolumeX, 
  Zap, 
  UploadCloud, 
  Trash2, 
  Wand2,
  Settings2,
  Feather,
  Smartphone,
  Monitor
} from "lucide-react";
import Link from "next/link";
import InteractiveSynonymText from "@/components/InteractiveSynonymText";

interface ParaphraseModeConfig {
  id: "bypass" | "academic" | "fluency" | "formal" | "creative" | "shorten" | "expand";
  label: string;
  desc: string;
  icon: string;
  badge?: string;
}

const MODES: ParaphraseModeConfig[] = [
  { id: "bypass", label: "Anti-AI Bypass", desc: "Aggressive syntax restructuring to evade Turnitin & GPTZero", icon: "🛡️", badge: "100% Bypass" },
  { id: "academic", label: "Academic Pro", desc: "Rigorous scholarly prose for journals and theses", icon: "🎓", badge: "Citations Safe" },
  { id: "fluency", label: "Fluency & Natural", desc: "Effortless flow and enhanced readability", icon: "⚡" },
  { id: "formal", label: "Formal Executive", desc: "Authoritative business and professional tone", icon: "👔" },
  { id: "creative", label: "Creative & Rich", desc: "High vocabulary diversity and engaging rhythm", icon: "💡" },
  { id: "shorten", label: "Shorten & Concise", desc: "Condense long sections to core arguments", icon: "✂️" },
  { id: "expand", label: "Deep Elaborator", desc: "Add detailed explanatory depth and context", icon: "🔍" }
];

const SAMPLE_TEXT = `It is important to note that artificial intelligence plays a crucial role in modern biomedical research. Furthermore, deep learning algorithms delve into complex genomic datasets seamlessly. In conclusion, utilizing holistic approaches fosters transformative breakthroughs across multi-agent healthcare ecosystems.`;

export default function ParaphraserPage() {
  const [inputText, setInputText] = useState(SAMPLE_TEXT);
  const [outputText, setOutputText] = useState("");
  const [selectedMode, setSelectedMode] = useState<ParaphraseModeConfig["id"]>("bypass");
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [providerUsed, setProviderUsed] = useState("");
  const [customKey, setCustomKey] = useState("");
  const [customEndpoint, setCustomEndpoint] = useState("");
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  
  // Mobile tab switcher: "input" | "output"
  const [mobileTab, setMobileTab] = useState<"input" | "output">("input");

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const storedKeys = localStorage.getItem("scholarmind_api_keys");
      if (storedKeys) {
        const parsed = JSON.parse(storedKeys);
        if (parsed.gemini) setCustomKey(parsed.gemini);
        if (parsed.customEndpoint) setCustomEndpoint(parsed.customEndpoint);
      }
    } catch (e) {
      console.warn("Storage error", e);
    }
  }, []);

  const handleParaphrase = async () => {
    if (!inputText.trim()) return;
    setIsLoading(true);

    try {
      const res = await fetch("/api/paraphrase", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(customKey ? { "x-api-key": customKey } : {})
        },
        body: JSON.stringify({
          text: inputText,
          mode: selectedMode,
          apiKey: customKey || undefined,
          customEndpoint: customEndpoint || undefined
        })
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setOutputText(data.result);
      setProviderUsed(data.providerUsed || "Neural Paraphraser");
      setMobileTab("output");
    } catch (err) {
      console.error("Paraphrase error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) setInputText(content);
    };
    reader.readAsText(file);
  };

  const handleDownload = () => {
    if (!outputText) return;
    const element = document.createElement("a");
    const file = new Blob([outputText], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = `ScholarMind_Paraphrased_${Date.now()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleToggleAudio = () => {
    if (!outputText) return;
    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    } else {
      const utterance = new SpeechSynthesisUtterance(outputText);
      utterance.rate = 0.95;
      utterance.onend = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
      setIsPlayingAudio(true);
    }
  };

  const wordCountIn = inputText.trim().split(/\s+/).filter(Boolean).length;
  const wordCountOut = outputText.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="max-w-7xl mx-auto space-y-6 lg:space-y-8 p-3 sm:p-4 lg:p-8 pb-28 lg:pb-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/10 flex items-center justify-center border border-indigo-500/20 text-indigo-600 shadow-sm shrink-0">
              <Feather className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">AI Paraphraser Pro</h1>
                <span className="px-2.5 py-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-[10px] font-black rounded-full uppercase tracking-wider shadow-sm">
                  Unlimited Length
                </span>
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black rounded-md uppercase tracking-wider">
                  Mobile & Web Adaptive
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Multi-mode syntactic inversion, anti-AI restructuring, and vocabulary enrichment.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/humanizer"
            className="px-4 py-2 bg-purple-50 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-purple-100 transition-all shadow-sm"
          >
            <Wand2 className="w-4 h-4 text-purple-600" />
            <span>Open AI Humanizer Pro</span>
          </Link>
          <Link
            href="/settings"
            className="p-2.5 glass-button rounded-xl text-slate-600 hover:text-indigo-600 transition-all"
            title="Configure API Keys"
          >
            <Settings2 className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Mobile Tab Stepper (Phone Only) */}
      <div className="flex lg:hidden bg-slate-200/70 p-1 rounded-2xl gap-1">
        <button
          onClick={() => setMobileTab("input")}
          className={`flex-1 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1 ${
            mobileTab === "input" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
          }`}
        >
          <span>Input Text</span>
          <span className="text-[10px] text-slate-400">({wordCountIn}w)</span>
        </button>

        <button
          onClick={() => setMobileTab("output")}
          className={`flex-1 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1 ${
            mobileTab === "output" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500"
          }`}
        >
          <span>Paraphrased Result</span>
          {wordCountOut > 0 && <span className="w-2 h-2 rounded-full bg-indigo-500" />}
        </button>
      </div>

      {/* Modes Navigation Ribbon */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => setSelectedMode(m.id)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap ${
              selectedMode === m.id
                ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20 scale-[1.02]"
                : "bg-white/80 hover:bg-white text-slate-600 border border-slate-200/80"
            }`}
          >
            <span>{m.icon}</span>
            <span>{m.label}</span>
            {m.badge && (
              <span className={`px-1.5 py-0.5 text-[9px] rounded-md uppercase tracking-wider font-extrabold ${
                selectedMode === m.id ? "bg-indigo-500 text-white" : "bg-indigo-50 text-indigo-600 border border-indigo-100"
              }`}>
                {m.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Paraphrasing Dual Pane Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
        {/* Left: Input */}
        <div className={`glass-card p-5 flex-col space-y-4 shadow-md min-h-[520px] ${
          mobileTab !== "input" ? "hidden lg:flex" : "flex"
        }`}>
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">Original Text</h3>
            </div>

            <div className="flex items-center gap-2">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept=".txt,.md,.tex,.doc,.docx" 
                className="hidden" 
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all text-xs font-medium flex items-center gap-1"
                title="Upload Document"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold uppercase hidden sm:inline">Upload</span>
              </button>
              <button 
                onClick={() => setInputText("")}
                className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                title="Clear Text"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Enter text to paraphrase with advanced structural inversion..."
            className="flex-1 w-full min-h-[340px] bg-transparent border-none focus:outline-none text-slate-800 font-serif leading-relaxed text-sm resize-none custom-scrollbar"
          />

          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
              <span className="text-indigo-600 font-extrabold">{wordCountIn} words</span>
              <span>•</span>
              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md text-[10px] font-black uppercase tracking-wider">
                Unlimited Words
              </span>
            </div>

            <button
              onClick={handleParaphrase}
              disabled={isLoading || !inputText.trim()}
              className={`w-full sm:w-auto px-8 py-3 premium-gradient text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-500/25 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 ${
                (isLoading || !inputText.trim()) ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Paraphrasing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Paraphrase Text</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Output */}
        <div className={`glass-card p-5 flex-col space-y-4 shadow-md min-h-[520px] bg-white/90 ${
          mobileTab !== "output" ? "hidden lg:flex" : "flex"
        }`}>
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">Paraphrased Output</h3>
              {outputText && (
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold rounded-md">
                  {selectedMode.toUpperCase()}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handleToggleAudio}
                className={`p-1.5 rounded-lg transition-all ${
                  isPlayingAudio ? "bg-indigo-100 text-indigo-600 animate-pulse" : "text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                }`}
                title="Voice Narration"
              >
                {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>

              <button
                onClick={handleCopy}
                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                title="Copy Output"
              >
                {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>

              <button
                onClick={handleDownload}
                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                title="Download .TXT"
              >
                <Download className="w-3.5 h-3.5" />
              </button>

              {outputText && (
                <Link
                  href={`/humanizer`}
                  className="px-3 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-purple-100 flex items-center gap-1"
                >
                  <Wand2 className="w-3 h-3 text-purple-600" />
                  <span>Humanize</span>
                </Link>
              )}
            </div>
          </div>

          <div className="flex-1 w-full min-h-[340px] text-slate-800 font-serif leading-relaxed text-sm overflow-y-auto custom-scrollbar">
            {isLoading ? (
              <div className="h-full flex flex-col items-center justify-center space-y-4 py-20 text-slate-400">
                <div className="w-14 h-14 premium-gradient rounded-3xl flex items-center justify-center shadow-xl animate-spin">
                  <RefreshCw className="w-7 h-7 text-white" />
                </div>
                <div className="text-center space-y-1">
                  <p className="text-xs font-black text-slate-900 uppercase tracking-widest">Inverting Syntax & Restructuring...</p>
                  <p className="text-[11px] text-slate-400">Transforming vocabulary into authentic scholarly prose</p>
                </div>
              </div>
            ) : outputText ? (
              <InteractiveSynonymText 
                text={outputText} 
                onTextChange={(newTxt) => setOutputText(newTxt)} 
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center space-y-3 py-20 text-slate-400 text-center">
                <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-300">
                  <Feather className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-600">No Paraphrased Output Yet</p>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-xs">
                    Choose a mode above and click "Paraphrase Text" to get interactive word synonyms.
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

            {providerUsed && (
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
                <Zap className="w-3 h-3 text-emerald-500" />
                <span>Engine: {providerUsed}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Mobile Floating Action Bar for Paraphraser */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 p-3 bg-white/95 backdrop-blur-md border-t border-slate-200 z-40 flex items-center gap-2 shadow-2xl">
        <button
          onClick={handleParaphrase}
          disabled={isLoading || !inputText.trim()}
          className="flex-1 py-3 premium-gradient text-white rounded-xl font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all"
        >
          {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>Paraphrase Text</span>
        </button>

        {outputText && (
          <button
            onClick={handleCopy}
            className="p-3 bg-slate-100 text-slate-700 rounded-xl font-bold active:scale-95"
            title="Copy"
          >
            {isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>
        )}
      </div>
    </div>
  );
}
