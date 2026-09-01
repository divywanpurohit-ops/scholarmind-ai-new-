"use client";

import { Sparkles, Microscope, ArrowRight, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

export default function ScientificDiscovery() {
  const [discovery, setDiscovery] = useState({
    title: "Quantum Entanglement in Biological Systems",
    field: "Quantum Biology",
    impact: "Could revolutionize how we understand photosynthesis efficiency.",
    insight: "Recent studies suggest that avian navigation might rely on quantum coherence in cryptochrome proteins."
  });

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-panel p-8 rounded-[2.5rem] bg-indigo-950 text-white relative overflow-hidden shadow-2xl border-none mt-12"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_-20%,rgba(99,102,241,0.3),transparent)]" />
      <div className="absolute -right-20 -top-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />
      
      <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center">
        <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center shrink-0 border border-white/10 shadow-2xl">
          <Microscope className="w-10 h-10 text-indigo-400" />
        </div>
        
        <div className="flex-1 space-y-4 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <div className="px-3 py-1 bg-indigo-500/20 text-indigo-300 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-500/20">
              Insight of the Day
            </div>
            <Zap className="w-3 h-3 text-amber-400 fill-amber-400" />
          </div>
          
          <div>
            <h3 className="text-2xl font-black tracking-tight mb-2">{discovery.title}</h3>
            <p className="text-sm text-indigo-200/70 font-medium leading-relaxed max-w-xl">
              {discovery.insight}
            </p>
          </div>
          
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 pt-2">
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase text-indigo-400 tracking-tighter">Impact Index</span>
              <span className="text-sm font-bold text-white">9.8 / 10</span>
            </div>
            <div className="w-px h-8 bg-white/10 hidden sm:block" />
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase text-indigo-400 tracking-tighter">Primary Field</span>
              <span className="text-sm font-bold text-white">{discovery.field}</span>
            </div>
            <button className="px-6 py-3 bg-white text-indigo-950 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-2 ml-auto shadow-xl">
              Explore Full Discovery
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
