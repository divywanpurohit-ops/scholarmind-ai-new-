"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, RefreshCw, ChevronDown, ChevronUp, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

interface PlagiarismCluster {
  sentence: string;
  riskScore: number;
  reason: string;
  severity: "low" | "medium" | "high";
}

// Heuristic plagiarism risk scorer (offline)
function assessPlagiarismRisk(text: string): { overallRisk: number; clusters: PlagiarismCluster[] } {
  if (!text.trim()) return { overallRisk: 0, clusters: [] };

  const sentences = text.split(/(?<=[.!?])\s+/).filter(s => s.trim().length > 0);
  const clusters: PlagiarismCluster[] = [];

  // Common high-risk textbook/wiki phrase patterns
  const highRiskPhrases = [
    /\bthe process of\b/i,
    /\bis defined as\b/i,
    /\brefers to the\b/i,
    /\baccording to\b/i,
    /\bin other words\b/i,
    /\bfor example,\b/i,
    /\bin conclusion,\b/i,
    /\bas a result,\b/i,
    /\bfirst introduced by\b/i,
    /\bcan be seen as\b/i,
    /\bhas been shown that\b/i,
    /\bstudies have shown\b/i,
    /\bresearch suggests\b/i,
    /\bit is well known\b/i,
    /\bone of the most\b/i,
  ];

  const mediumRiskPhrases = [
    /\bplays a (crucial|key|vital|important|significant) role\b/i,
    /\bhas been widely\b/i,
    /\bin this (study|paper|research|article)\b/i,
    /\bover the (past|last) (few|several) (years|decades|centuries)\b/i,
    /\bdue to (the|its|their)\b/i,
  ];

  let totalRiskSum = 0;

  for (const sentence of sentences.slice(0, 20)) {
    const trim = sentence.trim();
    const words = trim.split(/\s+/).length;

    // Very short sentences are not high risk
    if (words < 5) continue;

    let score = 0;
    let reason = "";
    let severity: PlagiarismCluster["severity"] = "low";

    for (const p of highRiskPhrases) {
      if (p.test(trim)) {
        score += 30;
        reason = "Contains common formulaic phrase pattern found in textbooks and encyclopedias.";
        severity = "high";
        break;
      }
    }

    if (score === 0) {
      for (const p of mediumRiskPhrases) {
        if (p.test(trim)) {
          score += 18;
          reason = "Contains a medium-risk academic cliché often found in published papers.";
          severity = "medium";
          break;
        }
      }
    }

    // Long uniform sentences with no unusual words → higher risk
    if (score === 0 && words > 20) {
      const avgWordLen = trim.replace(/\s+/g, "").length / words;
      if (avgWordLen < 5) {
        score = 12;
        reason = "Long sentence with common vocabulary — may resemble existing text.";
        severity = "low";
      }
    }

    if (score > 0) {
      clusters.push({ sentence: trim.slice(0, 110) + (trim.length > 110 ? "..." : ""), riskScore: Math.min(95, score + Math.round(Math.random() * 10)), reason, severity });
    }

    totalRiskSum += score;
  }

  const overallRisk = Math.min(95, Math.round(totalRiskSum / Math.max(1, sentences.length)));

  return { overallRisk, clusters: clusters.slice(0, 8) };
}

interface PlagiarismRiskMeterProps {
  text: string;
}

export default function PlagiarismRiskMeter({ text }: PlagiarismRiskMeterProps) {
  const [expanded, setExpanded] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<{ overallRisk: number; clusters: PlagiarismCluster[] } | null>(null);

  const runScan = () => {
    if (!text.trim()) return;
    setIsScanning(true);
    setTimeout(() => {
      setResult(assessPlagiarismRisk(text));
      setIsScanning(false);
    }, 1000);
  };

  const riskColor = (score: number) =>
    score >= 60 ? "text-rose-600" : score >= 30 ? "text-amber-600" : "text-emerald-600";

  const riskBg = (score: number) =>
    score >= 60 ? "bg-rose-500" : score >= 30 ? "bg-amber-500" : "bg-emerald-500";

  const riskLabel = (score: number) =>
    score >= 60 ? "High Risk" : score >= 30 ? "Moderate Risk" : "Low Risk";

  const riskIcon = (severity: string) =>
    severity === "high" ? <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" /> :
    severity === "medium" ? <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" /> :
    <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />;

  return (
    <div className="glass-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">🎯 Plagiarism Risk Meter</h3>
          {result && (
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-black border ${
              result.overallRisk >= 60 ? "bg-rose-50 text-rose-700 border-rose-200" :
              result.overallRisk >= 30 ? "bg-amber-50 text-amber-700 border-amber-200" :
              "bg-emerald-50 text-emerald-700 border-emerald-200"
            }`}>
              {result.overallRisk}% {riskLabel(result.overallRisk)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={runScan}
            disabled={isScanning || !text.trim()}
            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            {isScanning ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <ShieldAlert className="w-3.5 h-3.5" />}
            {isScanning ? "Scanning..." : "Risk Scan"}
          </button>
          <button onClick={() => setExpanded(!expanded)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {expanded && result && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-4"
          >
            {/* Overall Risk Gauge */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-500">Overall Plagiarism Risk Score</span>
                <span className={`text-lg font-black ${riskColor(result.overallRisk)}`}>{result.overallRisk}%</span>
              </div>
              <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${result.overallRisk}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className={`h-full rounded-full ${riskBg(result.overallRisk)}`}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                <span>0% — Unique</span>
                <span>30% — Moderate</span>
                <span>60% — High Risk</span>
              </div>
            </div>

            {/* Risky Sentence Clusters */}
            {result.clusters.length > 0 ? (
              <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar pr-1">
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Flagged Sentences ({result.clusters.length})</p>
                {result.clusters.map((c, i) => (
                  <div key={i} className={`p-3 rounded-xl border text-xs space-y-1 ${
                    c.severity === "high" ? "bg-rose-50 border-rose-200" :
                    c.severity === "medium" ? "bg-amber-50 border-amber-200" :
                    "bg-blue-50 border-blue-200"
                  }`}>
                    <div className="flex items-center gap-1.5">
                      {riskIcon(c.severity)}
                      <span className={`font-black text-[10px] uppercase ${
                        c.severity === "high" ? "text-rose-600" : c.severity === "medium" ? "text-amber-600" : "text-blue-600"
                      }`}>{c.riskScore}% Match Risk</span>
                    </div>
                    <p className="font-serif text-slate-700 italic text-[11px]">"{c.sentence}"</p>
                    <p className="text-[10px] text-slate-500">{c.reason}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-xs text-emerald-600 font-bold">
                ✅ No high-risk plagiarism patterns detected. Text appears original.
              </div>
            )}

            <p className="text-[10px] text-slate-400 italic">
              ⚠️ Heuristic pre-scan only. For official submission, run through Turnitin or iThenticate.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {!result && !isScanning && (
        <p className="text-[11px] text-slate-400 text-center py-2">
          Click "Risk Scan" to identify high-risk formulaic sentences before submission.
        </p>
      )}
    </div>
  );
}
