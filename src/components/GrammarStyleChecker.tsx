"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertTriangle, XCircle, RefreshCw, Sparkles, ChevronDown, ChevronUp } from "lucide-react";

interface GrammarIssue {
  id: number;
  type: "grammar" | "style" | "clarity" | "wordiness";
  severity: "error" | "warning" | "suggestion";
  original: string;
  suggestion: string;
  explanation: string;
  startIndex: number;
}

// Heuristic grammar & style rules (offline, no API)
function analyzeGrammarAndStyle(text: string): GrammarIssue[] {
  const issues: GrammarIssue[] = [];
  let id = 0;

  const rules: { pattern: RegExp; type: GrammarIssue["type"]; severity: GrammarIssue["severity"]; getSuggestion: (m: string) => string; explanation: string }[] = [
    // Passive Voice
    { pattern: /\b(is|are|was|were|been|being)\s+(being\s+)?\w+ed\b/gi, type: "style", severity: "warning", getSuggestion: m => `[Active voice alternative]`, explanation: "Passive voice weakens academic prose. Prefer active constructions." },
    // Wordy phrases
    { pattern: /\bin order to\b/gi, type: "wordiness", severity: "suggestion", getSuggestion: () => "to", explanation: '"In order to" is redundant — just use "to".' },
    { pattern: /\bdue to the fact that\b/gi, type: "wordiness", severity: "suggestion", getSuggestion: () => "because", explanation: '"Due to the fact that" is wordy — replace with "because".' },
    { pattern: /\bat this point in time\b/gi, type: "wordiness", severity: "suggestion", getSuggestion: () => "now", explanation: '"At this point in time" is verbose — use "now".' },
    { pattern: /\bthe fact that\b/gi, type: "wordiness", severity: "suggestion", getSuggestion: () => "[remove]", explanation: '"The fact that" can almost always be removed.' },
    { pattern: /\ba number of\b/gi, type: "wordiness", severity: "suggestion", getSuggestion: () => "several / many", explanation: '"A number of" is vague — use "several" or "many".' },
    // Vague language
    { pattern: /\bvery (important|significant|big|small|large|clear)\b/gi, type: "style", severity: "warning", getSuggestion: m => m.replace(/^very /, ""), explanation: '"Very" weakens the adjective. Use a stronger word directly.' },
    { pattern: /\bquite (important|significant|big|large|clear)\b/gi, type: "style", severity: "warning", getSuggestion: m => m.replace(/^quite /, ""), explanation: '"Quite" is a weak intensifier in academic writing.' },
    // Repetition of common filler
    { pattern: /\b(basically|literally|actually)\b/gi, type: "style", severity: "suggestion", getSuggestion: () => "[remove]", explanation: 'Filler words like "basically", "literally", "actually" dilute academic tone.' },
    // Double negatives
    { pattern: /\bnot un\w+\b/gi, type: "grammar", severity: "warning", getSuggestion: m => `[positive form of "${m.replace("not un", "")}"]`, explanation: "Double negatives create ambiguity. Prefer a direct positive statement." },
    // Comma splice (approximate)
    { pattern: /[a-z]\s*,\s*(however|therefore|thus|moreover|furthermore)\s+[a-z]/gi, type: "grammar", severity: "error", getSuggestion: m => m.replace(",", ";"), explanation: 'Use a semicolon before conjunctive adverbs like "however", "therefore".' },
    // Subject-verb agreement approximation
    { pattern: /\b(each|every|either|neither)\s+(of\s+)?(the\s+)?\w+\s+are\b/gi, type: "grammar", severity: "error", getSuggestion: m => m.replace(" are", " is"), explanation: '"Each/every/either/neither" takes a singular verb ("is", not "are").' },
    // Commonly confused words
    { pattern: /\beffect\s+(on|upon|of)\b/gi, type: "grammar", severity: "suggestion", getSuggestion: () => "affect", explanation: '"Effect" is usually a noun. Use "affect" as a verb.' },
    // Sentence starting with 'And' or 'But'
    { pattern: /(?:^|\.\s+)(And|But)\s+[A-Z]/gm, type: "style", severity: "suggestion", getSuggestion: m => m.replace(/^And/, "Furthermore").replace(/^But/, "However"), explanation: 'Avoid starting academic sentences with "And" or "But". Use "Furthermore" or "However".' },
    // Excessive use of "this"
    { pattern: /\bThis\s+(is|shows|demonstrates|proves|indicates)\b/gi, type: "style", severity: "suggestion", getSuggestion: m => "[Specify what 'this' refers to]", explanation: '"This" without a clear antecedent is ambiguous in academic writing.' },
  ];

  for (const rule of rules) {
    let match;
    rule.pattern.lastIndex = 0;
    while ((match = rule.pattern.exec(text)) !== null && issues.length < 20) {
      issues.push({
        id: id++,
        type: rule.type,
        severity: rule.severity,
        original: match[0],
        suggestion: rule.getSuggestion(match[0]),
        explanation: rule.explanation,
        startIndex: match.index,
      });
    }
  }

  return issues.slice(0, 15);
}

interface GrammarStyleCheckerProps {
  text: string;
  onApplyFix?: (original: string, replacement: string) => void;
}

export default function GrammarStyleChecker({ text, onApplyFix }: GrammarStyleCheckerProps) {
  const [expanded, setExpanded] = useState(true);
  const [dismissed, setDismissed] = useState<number[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [issues, setIssues] = useState<GrammarIssue[] | null>(null);

  const runScan = () => {
    if (!text.trim()) return;
    setIsScanning(true);
    setTimeout(() => {
      setIssues(analyzeGrammarAndStyle(text));
      setIsScanning(false);
      setDismissed([]);
    }, 800);
  };

  const visibleIssues = (issues || []).filter(i => !dismissed.includes(i.id));
  const errorCount = visibleIssues.filter(i => i.severity === "error").length;
  const warningCount = visibleIssues.filter(i => i.severity === "warning").length;
  const suggestionCount = visibleIssues.filter(i => i.severity === "suggestion").length;

  const severityColor = {
    error: "bg-rose-50 border-rose-200 text-rose-700",
    warning: "bg-amber-50 border-amber-200 text-amber-700",
    suggestion: "bg-blue-50 border-blue-200 text-blue-700",
  };

  const severityIcon = {
    error: <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />,
    warning: <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />,
    suggestion: <Sparkles className="w-3.5 h-3.5 text-blue-500 shrink-0" />,
  };

  const typeLabel = { grammar: "Grammar", style: "Style", clarity: "Clarity", wordiness: "Wordiness" };

  return (
    <div className="glass-card p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">📊 Grammar & Style Checker</h3>
          {issues !== null && (
            <div className="flex items-center gap-1.5">
              {errorCount > 0 && <span className="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-md text-[10px] font-black">{errorCount} Errors</span>}
              {warningCount > 0 && <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-md text-[10px] font-black">{warningCount} Warnings</span>}
              {suggestionCount > 0 && <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-md text-[10px] font-black">{suggestionCount} Tips</span>}
              {visibleIssues.length === 0 && <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md text-[10px] font-black">✓ All Clear</span>}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={runScan}
            disabled={isScanning || !text.trim()}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            {isScanning ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
            {isScanning ? "Scanning..." : "Scan Now"}
          </button>
          <button onClick={() => setExpanded(!expanded)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Issues List */}
      <AnimatePresence>
        {expanded && issues !== null && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar pr-1"
          >
            {visibleIssues.length === 0 ? (
              <div className="text-center py-6 text-xs text-emerald-600 font-bold">
                ✅ No grammar or style issues found! Your text is clean.
              </div>
            ) : (
              visibleIssues.map(issue => (
                <motion.div
                  key={issue.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className={`p-3 rounded-xl border text-xs space-y-1.5 ${severityColor[issue.severity]}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {severityIcon[issue.severity]}
                      <span className="font-black uppercase text-[10px] tracking-wider">{typeLabel[issue.type]}</span>
                      <span className="font-mono bg-white/60 px-1.5 py-0.5 rounded text-[10px]">"{issue.original}"</span>
                      <span>→</span>
                      <span className="font-bold italic">{issue.suggestion}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {onApplyFix && issue.suggestion !== "[remove]" && issue.suggestion !== "[Active voice alternative]" && !issue.suggestion.startsWith("[") && (
                        <button
                          onClick={() => { onApplyFix(issue.original, issue.suggestion); setDismissed(d => [...d, issue.id]); }}
                          className="px-2 py-0.5 bg-white/80 border border-current rounded-md text-[10px] font-black hover:bg-white transition-all"
                        >Apply</button>
                      )}
                      <button onClick={() => setDismissed(d => [...d, issue.id])} className="px-2 py-0.5 text-[10px] font-bold opacity-60 hover:opacity-100">✕</button>
                    </div>
                  </div>
                  <p className="text-[11px] opacity-80 pl-5">{issue.explanation}</p>
                </motion.div>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {!issues && !isScanning && (
        <p className="text-[11px] text-slate-400 text-center py-2">
          Click "Scan Now" to check for grammar, passive voice, wordiness, and style issues.
        </p>
      )}
    </div>
  );
}
