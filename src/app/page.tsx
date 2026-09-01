"use client";

import { 
  Search, 
  PenTool, 
  BookOpen, 
  Sparkles, 
  TrendingUp, 
  Clock, 
  Activity, 
  FileText, 
  Presentation, 
  Video, 
  Database, 
  Zap, 
  ArrowUpRight,
  Calculator,
  ShieldCheck,
  CheckCircle2,
  Wand2,
  Feather
} from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import ScientificDiscovery from "@/components/ScientificDiscovery";

const actionCards = [
  { title: "AI Humanizer Pro", desc: "100% bypass AI detection (Turnitin, GPTZero, CopyLeaks) with Double-Bypass.", icon: Wand2, href: "/humanizer", color: "bg-indigo-600" },
  { title: "AI Paraphraser Pro", desc: "Deep structural rewriting, syntactic inversion, and scholarly modes.", icon: Feather, href: "/paraphraser", color: "bg-purple-600" },
  { title: "Academic Search", desc: "Access 200M+ peer-reviewed papers with AI summaries.", icon: Search, href: "/search", color: "bg-blue-600" },
  { title: "AI Writer", desc: "Draft methodology, findings, and abstracts instantly.", icon: PenTool, href: "/writer", color: "bg-emerald-600" },
  { title: "Review Synthesis", desc: "Synthesize literature reviews from multiple DOIs.", icon: BookOpen, href: "/review", color: "bg-rose-600" },
  { title: "PPT Studio", desc: "Generate professional slides from research abstracts.", icon: Presentation, href: "/ppt", color: "bg-amber-600" },
  { title: "Video Studio", desc: "Create scientific visualizations from text prompts.", icon: Video, href: "/video", color: "bg-sky-600" },
  { title: "Data Lab", desc: "Advanced statistical analysis and chart generation.", icon: Activity, href: "/data-lab", color: "bg-violet-600" },
  { title: "Research Audit", desc: "Ensure manuscript integrity and academic tone.", icon: ShieldCheck, href: "/audit", color: "bg-teal-600" },
  { title: "RAG Copilot", desc: "Interactive chat with your research documents.", icon: Database, href: "/copilot", color: "bg-slate-900" },
];

const stats = [
  { label: "Total Citations", value: "1,248", growth: "+12%", icon: FileText },
  { label: "Impact Factor", value: "8.4", growth: "+0.4", icon: TrendingUp },
  { label: "Active Reviews", value: "4", growth: "Stable", icon: Activity },
  { label: "Data Samples", value: "42.5k", growth: "+5k", icon: Calculator },
];

const recentActivity = [
  { id: 1, action: "Search Result Saved", detail: "Nature Climate Change: CRISPR Methodology", time: "2m ago", status: "success", icon: Search },
  { id: 2, action: "PPT Generated", detail: "Quantum Computing Survey v2", time: "15m ago", status: "success", icon: Presentation },
  { id: 3, action: "Audit Failed", detail: "Tone check on manuscript draft - Informal language detected", time: "1h ago", status: "error", icon: ShieldCheck },
];

export default function Dashboard() {
  const [profile, setProfile] = useState<any>({ name: "Scholar" });
  const [dailyTip, setDailyTip] = useState("Loading scholarly tip...");

  useEffect(() => {
    const savedProfile = JSON.parse(localStorage.getItem("scholarmind_profile") || "{}");
    if (savedProfile.name) {
      setProfile(savedProfile);
    } else {
      const defaultProfile = { name: "Dr. Scholar", institution: "Global Research Institute", field: "Advanced AI & Quantum Computing" };
      localStorage.setItem("scholarmind_profile", JSON.stringify(defaultProfile));
      setProfile(defaultProfile);
    }

    const fetchTip = async () => {
      try {
        const savedKeys = JSON.parse(localStorage.getItem("scholarmind_api_keys") || "{}");
        const userKey = savedKeys.gemini;
        const res = await fetch("/api/writer", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-api-key": userKey || "" },
          body: JSON.stringify({ text: "Provide one precise, high-impact academic research tip for today.", tool: "draft" })
        });
        const data = await res.json();
        setDailyTip(data.result || "Consistent writing is the key to publication.");
      } catch (e) {
        setDailyTip("Focus on clarity and reproducibility in your methodology.");
      }
    };
    fetchTip();
  }, []);

  return (
    <div className="space-y-10 pb-8">
      {/* Hero Section */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="flex-1 space-y-6">
          <div className="space-y-2">
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-widest"
            >
              <Sparkles className="w-4 h-4" />
              Welcome back, {profile.name}
            </motion.div>
            <h1 className="text-4xl lg:text-6xl font-black text-slate-900 tracking-tight leading-none">
              The Future of <span className="text-indigo-600">Research</span> is Here.
            </h1>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <Link href="/search" className="px-8 py-4 premium-gradient text-white rounded-2xl font-bold text-sm shadow-xl shadow-indigo-500/20 hover:scale-105 transition-all flex items-center gap-2">
              <Search className="w-5 h-5" />
              Deep Search
            </Link>
            <Link href="/writer" className="px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-2xl font-bold text-sm hover:bg-slate-50 transition-all flex items-center gap-2">
              <PenTool className="w-5 h-5 text-indigo-600" />
              AI Writer
            </Link>
          </div>
        </div>

        <div className="w-full lg:w-96 glass-panel p-8 space-y-6 bg-slate-900 text-white border-none shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <TrendingUp className="w-32 h-32" />
          </div>
          <div className="space-y-4 relative z-10">
            <div className="flex items-center gap-2 text-indigo-400 text-[10px] font-black uppercase tracking-widest">
              <Zap className="w-4 h-4" />
              Daily Research Brief
            </div>
            <p className="text-lg font-bold leading-snug">
              {dailyTip}
            </p>
            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <span className="text-[10px] text-slate-400 font-medium">Updated 5m ago</span>
              <button className="text-[10px] text-indigo-400 font-bold uppercase hover:underline">Full Analysis</button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className="glass-panel p-6 rounded-3xl hover:border-indigo-200 transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-slate-50 rounded-xl group-hover:bg-indigo-50 transition-all">
                <stat.icon className="w-5 h-5 text-slate-400 group-hover:text-indigo-600" />
              </div>
              <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-1 rounded-lg">
                {stat.growth}
              </span>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
              <h3 className="text-3xl font-black text-slate-900">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Module Hub */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Module Hub</h2>
            <button className="text-xs font-bold text-indigo-600 hover:underline">View All Tools</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {actionCards.map((card, i) => (
              <Link key={card.title} href={card.href}>
                <motion.div 
                  whileHover={{ y: -5 }}
                  className="p-6 bg-white border border-slate-100 rounded-[2rem] hover:shadow-xl transition-all flex items-start gap-5 group"
                >
                  <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0", card.color)}>
                    <card.icon className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{card.title}</h3>
                    <p className="text-sm text-slate-500 font-medium line-clamp-1">{card.desc}</p>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>

        {/* Sidebar Activity */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Live Activity</h2>
            <Clock className="w-5 h-5 text-slate-300" />
          </div>
          <div className="space-y-4">
            {recentActivity.map((item, i) => (
              <div key={item.id} className="flex gap-4 p-4 bg-white border border-slate-100 rounded-2xl">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                  item.status === 'success' ? 'bg-emerald-50 text-emerald-500' : 'bg-rose-50 text-rose-500'
                )}>
                  <item.icon className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-900">{item.action}</h4>
                    <span className="text-[10px] text-slate-400">{item.time}</span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium line-clamp-1">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="p-8 bg-indigo-50 rounded-[2rem] space-y-4 border border-indigo-100 relative overflow-hidden">
            <div className="relative z-10 space-y-4">
              <h3 className="text-lg font-bold text-indigo-900">Research Progress</h3>
              <p className="text-xs text-indigo-600 font-medium">You are in the top 5% of active researchers this week. Keep going!</p>
              <div className="h-2 bg-indigo-200 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: "75%" }}
                  transition={{ duration: 1.5 }}
                  className="h-full bg-indigo-600" 
                />
              </div>
              <div className="flex justify-between text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
                <span>Phase: Analysis</span>
                <span>75%</span>
              </div>
            </div>
            <Sparkles className="absolute -bottom-4 -right-4 w-24 h-24 text-indigo-200/50" />
          </div>
        </div>
      </div>
      
      {/* Visualizer Showcase */}
      <div className="pt-10">
        <div className="flex items-center justify-between mb-8">
           <div>
              <h2 className="text-3xl font-bold text-slate-900">Scientific Discovery</h2>
              <p className="text-slate-500 font-medium">Visualizing global research trends in real-time.</p>
           </div>
           <button className="px-6 py-3 bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-widest">Open Visualizer</button>
        </div>
        <ScientificDiscovery />
      </div>
    </div>
  );
}
