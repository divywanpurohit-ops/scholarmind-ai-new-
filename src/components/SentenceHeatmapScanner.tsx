"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Sparkles, 
  RefreshCw, 
  Sliders, 
  Copy, 
  Check,
  ChevronRight,
  Info
} from "lucide-react";
import { COMPREHENSIVE_AI_TRIGGERS } from "@/lib/humanizer-engine";

interface SentenceAnalysis {
  id: number;
  text: string;
  wordCount: number;
  aiScore: number;
  burstiness: number;
  flaggedKeywords: string[];
  status: "safe" | "warning" | "danger";
}

interface SentenceHeatmapScannerProps {
  text: string;
  onSentenceRewrite?: (sentenceId: number, newSentence: string) => void;
  onTextUpdate?: (newFullText: string) => void;
}

export default function SentenceHeatmapScanner({ text, onSentenceRewrite, onTextUpdate }: SentenceHeatmapScannerProps) {
  const [selectedSentence, setSelectedSentence] = useState<SentenceAnalysis | null>(null);
  const [isRewriting, setIsRewriting] = useState(false);
  const [copied, setCopied] = useState(false);

  // Split text into sentences and analyze each individually
  const sentencesRaw = text.split(/(?<=[.!?])\s+/).filter(s => s.trim().length > 0);

  const analyzedSentences: SentenceAnalysis[] = sentencesRaw.map((sentence, idx) => {
    const trimmed = sentence.trim();
    const words = trimmed.split(/\s+/).filter(Boolean);
    const wordCount = words.length;

    // Check for AI triggers
    const flagged: string[] = [];
    COMPREHENSIVE_AI_TRIGGERS.forEach(([pattern]) => {
      const match = trimmed.match(pattern);
      if (match) {
        flagged.push(match[0]);
      }
    });

    let aiScore = 0;
    if (flagged.length > 0) {
      aiScore = Math.min(98, 65 + flagged.length * 15);
    } else if (wordCount >= 14 && wordCount <= 22 && /^It is|^This|^Furthermore|^In conclusion/i.test(trimmed)) {
      aiScore = 45;
    } else {
      // Natural varied human sentence
      aiScore = Math.max(0, Math.min(8, Math.round(12 - (wordCount % 5))));
    }

    let status: "safe" | "warning" | "danger" = "safe";
    if (aiScore > 50) status = "danger";
    else if (aiScore > 20) status = "warning";

    return {
      id: idx,
      text: trimmed,
      wordCount,
      aiScore,
      burstiness: Math.min(100, Math.max(20, wordCount * 4)),
      flaggedKeywords: flagged,
      status
    };
  });

  const avgAIScore = analyzedSentences.length > 0
    ? Math.round(analyzedSentences.reduce((acc, s) => acc + s.aiScore, 0) / analyzedSentences.length)
    : 0;

  const safeCount = analyzedSentences.filter(s => s.status === "safe").length;
  const warningCount = analyzedSentences.filter(s => s.status === "warning").length;
  const dangerCount = analyzedSentences.filter(s => s.status === "danger").length;

  const handleRewriteSentence = async (sentence: SentenceAnalysis) => {
    setIsRewriting(true);
    try {
      const res = await fetch("/api/paraphrase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sentence.text,
          mode: "bypass"
        })
      });
      const data = await res.json();
      if (data.result) {
        if (onSentenceRewrite) {
          onSentenceRewrite(sentence.id, data.result);
        } else if (onTextUpdate) {
          const updated = analyzedSentences.map(s => s.id === sentence.id ? data.result : s.text).join(" ");
          onTextUpdate(updated);
        }
        setSelectedSentence(null);
      }
    } catch (err) {
      console.error("Sentence rewrite failed:", err);
    } finally {
      setIsRewriting(false);
    }
  };

  return (
    <div className="glass-card p-5 space-y-5">
      {/* Header Summary Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              🔍 Live Sentence-by-Sentence AI Heatmap
            </h3>
            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-black rounded-md">
              Interactive Scanner
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any sentence to inspect individual token entropy, burstiness, and rewrite single sentences.
          </p>
        </div>

        {/* Aggregate Stats Badges */}
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            {safeCount} Human (0-10% AI)
          </span>
          {warningCount > 0 && (
            <span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-xs font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              {warningCount} Mild Risk
            </span>
          )}
          {dangerCount > 0 && (
            <span className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              {dangerCount} High AI
            </span>
          )}
        </div>
      </div>

      {/* Heatmap Interactive Sentences Flow */}
      <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/80 leading-relaxed font-serif text-sm space-x-1.5 custom-scrollbar max-h-[360px] overflow-y-auto">
        {analyzedSentences.map((s) => {
          const isSelected = selectedSentence?.id === s.id;
          let bgColor = "hover:bg-slate-200/80";
          let textColor = "text-slate-800";
          let borderStyle = "";

          if (s.status === "safe") {
            bgColor = isSelected ? "bg-emerald-200 text-emerald-950 font-semibold" : "hover:bg-emerald-100 text-slate-800";
          } else if (s.status === "warning") {
            bgColor = isSelected ? "bg-amber-200 text-amber-950 font-semibold" : "bg-amber-50 hover:bg-amber-100 text-amber-900";
            borderStyle = "border-b-2 border-amber-400";
          } else if (s.status === "danger") {
            bgColor = isSelected ? "bg-rose-200 text-rose-950 font-semibold" : "bg-rose-50 hover:bg-rose-100 text-rose-900";
            borderStyle = "border-b-2 border-rose-500";
          }

          return (
            <span
              key={s.id}
              onClick={() => setSelectedSentence(s)}
              className={`cursor-pointer px-1 py-0.5 rounded transition-all inline ${bgColor} ${textColor} ${borderStyle}`}
              title={`Click to inspect (AI Risk: ${s.aiScore}%)`}
            >
              {s.text}{" "}
            </span>
          );
        })}
      </div>

      {/* Selected Sentence Inspection Drawer */}
      <AnimatePresence>
        {selectedSentence && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="p-4 bg-white rounded-2xl border border-indigo-100 shadow-lg space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${
                  selectedSentence.status === "safe" ? "bg-emerald-500" : selectedSentence.status === "warning" ? "bg-amber-500" : "bg-rose-500"
                }`} />
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
                  Sentence #{selectedSentence.id + 1} Analysis
                </h4>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                  selectedSentence.status === "safe" ? "bg-emerald-50 text-emerald-700" : selectedSentence.status === "warning" ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700"
                }`}>
                  {selectedSentence.aiScore}% AI Risk
                </span>
                <button
                  onClick={() => setSelectedSentence(null)}
                  className="text-xs text-slate-400 hover:text-slate-600 font-bold"
                >
                  ✕ Close
                </button>
              </div>
            </div>

            <p className="text-xs font-serif text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              "{selectedSentence.text}"
            </p>

            {selectedSentence.flaggedKeywords.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap text-xs">
                <span className="text-[11px] font-bold text-rose-600">Flagged AI Patterns:</span>
                {selectedSentence.flaggedKeywords.map((k, i) => (
                  <span key={i} className="px-2 py-0.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-md text-[10px] font-mono font-bold">
                    {k}
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div className="flex items-center gap-3 text-[11px] text-slate-500">
                <span>{selectedSentence.wordCount} words</span>
                <span>•</span>
                <span>Burstiness: {selectedSentence.burstiness}/100</span>
              </div>

              <button
                onClick={() => handleRewriteSentence(selectedSentence)}
                disabled={isRewriting}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
              >
                {isRewriting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Rewrite Only This Sentence</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
