"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, RefreshCw, Check } from "lucide-react";

// Contextual Academic & Natural Synonym Dictionary
const SYNONYM_DICTIONARY: Record<string, string[]> = {
  examine: ["investigate", "explore", "analyze", "scrutinize", "dissect", "inspect"],
  investigate: ["examine", "explore", "probe", "scrutinize", "evaluate", "assess"],
  explore: ["investigate", "examine", "survey", "delve into", "probe", "evaluate"],
  analyze: ["evaluate", "dissect", "assess", "appraise", "interpret", "scrutinize"],
  reveals: ["demonstrates", "indicates", "suggests", "uncovers", "exhibits", "shows"],
  demonstrates: ["reveals", "illustrates", "indicates", "manifests", "substantiates"],
  indicates: ["suggests", "points to", "implies", "reveals", "denotes"],
  significant: ["notable", "substantial", "consequential", "marked", "meaningful"],
  essential: ["indispensable", "vital", "fundamental", "critical", "pivotal"],
  fundamental: ["foundational", "core", "basic", "primary", "essential"],
  primary: ["chief", "main", "foremost", "leading", "central"],
  framework: ["structure", "methodology", "architecture", "model", "schema"],
  methodology: ["approach", "procedure", "framework", "technique", "protocol"],
  results: ["findings", "outcomes", "data", "observations", "conclusions"],
  findings: ["results", "discoveries", "insights", "observations", "conclusions"],
  insights: ["findings", "perspectives", "understandings", "observations"],
  effective: ["impactful", "efficacious", "productive", "successful", "potent"],
  impactful: ["effective", "consequential", "transformative", "significant"],
  comprehensive: ["exhaustive", "thorough", "broad", "integrated", "complete"],
  integrated: ["unified", "holistic", "coordinated", "consolidated", "cohesive"],
  dynamic: ["evolving", "active", "fluid", "adaptive", "energetic"],
  critical: ["crucial", "vital", "essential", "urgent", "consequential"],
  robust: ["resilient", "durable", "sturdy", "sound", "solid"],
  challenges: ["obstacles", "complexities", "difficulties", "impediments", "hurdles"],
  advancements: ["progress", "breakthroughs", "developments", "innovations", "strides"],
  innovations: ["breakthroughs", "novelties", "advancements", "inventions"],
  novel: ["innovative", "original", "unprecedented", "unique", "fresh"],
  perspective: ["viewpoint", "angle", "outlook", "stance", "paradigm"]
};

interface InteractiveSynonymTextProps {
  text: string;
  onTextChange: (newText: string) => void;
}

export default function InteractiveSynonymText({ text, onTextChange }: InteractiveSynonymTextProps) {
  const [selectedWordIndex, setSelectedWordIndex] = useState<number | null>(null);
  const [activeSynonyms, setActiveSynonyms] = useState<string[]>([]);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Split text while preserving punctuation and spacing
  const tokens = text.split(/(\s+|[.,!?;:()]+)/);

  const handleWordClick = (word: string, index: number) => {
    const clean = word.toLowerCase().replace(/[^a-z]/g, "");
    const synonyms = SYNONYM_DICTIONARY[clean];

    if (synonyms && synonyms.length > 0) {
      setSelectedWordIndex(index);
      setActiveSynonyms(synonyms);
    } else {
      setSelectedWordIndex(null);
      setActiveSynonyms([]);
    }
  };

  const handleApplySynonym = (synonym: string, tokenIndex: number, originalToken: string) => {
    // Preserve capitalization if original was capitalized
    const isCapitalized = /^[A-Z]/.test(originalToken);
    const replacement = isCapitalized ? synonym.charAt(0).toUpperCase() + synonym.slice(1) : synonym;

    const newTokens = [...tokens];
    newTokens[tokenIndex] = replacement;
    const updated = newTokens.join("");
    onTextChange(updated);
    setSelectedWordIndex(null);
  };

  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setSelectedWordIndex(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative select-text whitespace-pre-wrap leading-relaxed">
      {tokens.map((token, idx) => {
        const clean = token.toLowerCase().replace(/[^a-z]/g, "");
        const hasSynonyms = Boolean(SYNONYM_DICTIONARY[clean]);
        const isSelected = selectedWordIndex === idx;

        if (hasSynonyms) {
          return (
            <span key={idx} className="relative inline-block">
              <span
                onClick={() => handleWordClick(token, idx)}
                className={`cursor-pointer px-0.5 rounded transition-all duration-150 border-b border-dotted border-indigo-400 font-medium ${
                  isSelected ? "bg-indigo-600 text-white font-bold" : "hover:bg-indigo-50 hover:text-indigo-700"
                }`}
                title="Click for academic synonyms"
              >
                {token}
              </span>

              {/* Synonym Popover Dropdown */}
              {isSelected && (
                <div
                  ref={popoverRef}
                  className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 w-44 bg-white border border-indigo-100 rounded-xl shadow-2xl p-1.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-150"
                >
                  <div className="px-2 py-1 text-[10px] font-black uppercase text-indigo-600 border-b border-slate-100 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-indigo-500" />
                    <span>Academic Synonyms</span>
                  </div>
                  <div className="py-1 max-h-36 overflow-y-auto space-y-0.5 custom-scrollbar">
                    {activeSynonyms.map((s, sIdx) => (
                      <button
                        key={sIdx}
                        onClick={() => handleApplySynonym(s, idx, token)}
                        className="w-full text-left px-2.5 py-1 text-slate-700 hover:bg-indigo-50 hover:text-indigo-900 rounded-lg text-xs font-serif font-medium transition-colors flex items-center justify-between"
                      >
                        <span>{s}</span>
                        <Check className="w-3 h-3 text-emerald-500 opacity-0 group-hover:opacity-100" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </span>
          );
        }

        return <span key={idx}>{token}</span>;
      })}
    </div>
  );
}
