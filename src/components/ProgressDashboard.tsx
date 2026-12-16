"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  Trophy, Target, Flame, TrendingUp, Plus, Check, 
  Star, Zap, BookOpen, Wand2, Feather, RefreshCw,
  Award, Calendar, BarChart3
} from "lucide-react";

interface WritingGoal {
  id: string;
  title: string;
  target: number;
  unit: string;
  current: number;
  icon: string;
  color: string;
}

interface DailySession {
  date: string;
  wordsHumanized: number;
  wordsParaphrased: number;
  bypassRuns: number;
  streak: boolean;
}

const DEFAULT_GOALS: WritingGoal[] = [
  { id: "words_humanized", title: "Words Humanized Today", target: 2000, unit: "words", current: 0, icon: "🛡️", color: "from-indigo-500 to-purple-500" },
  { id: "bypass_runs", title: "Double-Bypass Runs", target: 5, unit: "runs", current: 0, icon: "⚡", color: "from-amber-500 to-orange-500" },
  { id: "documents", title: "Documents Processed", target: 3, unit: "docs", current: 0, icon: "📄", color: "from-emerald-500 to-teal-500" },
  { id: "paraphrase", title: "Paragraphs Paraphrased", target: 10, unit: "paras", current: 0, icon: "✍️", color: "from-rose-500 to-pink-500" },
];

const BADGES = [
  { id: "first_bypass", icon: "🚀", label: "First Bypass", desc: "Ran your first Double-Bypass", condition: (s: DailySession[]) => s.some(d => d.bypassRuns > 0) },
  { id: "1000_words", icon: "📖", label: "1K Wordsmith", desc: "Humanized 1,000+ words", condition: (s: DailySession[]) => s.reduce((a, d) => a + d.wordsHumanized, 0) >= 1000 },
  { id: "streak_3", icon: "🔥", label: "3-Day Streak", desc: "Active 3 days in a row", condition: (s: DailySession[]) => s.filter(d => d.streak).length >= 3 },
  { id: "ghost_writer", icon: "👻", label: "Ghost Writer", desc: "Humanized 10K+ total words", condition: (s: DailySession[]) => s.reduce((a, d) => a + d.wordsHumanized, 0) >= 10000 },
  { id: "prolific", icon: "🏆", label: "Prolific Researcher", desc: "Processed 20+ documents", condition: (s: DailySession[]) => s.reduce((a, d) => a + 1, 0) >= 20 },
  { id: "speedrun", icon: "⚡", label: "Speed Runner", desc: "5+ bypass runs in one day", condition: (s: DailySession[]) => s.some(d => d.bypassRuns >= 5) },
];

export default function ProgressDashboard() {
  const [goals, setGoals] = useState<WritingGoal[]>(DEFAULT_GOALS);
  const [sessions, setSessions] = useState<DailySession[]>([]);
  const [streak, setStreak] = useState(0);
  const [totalWords, setTotalWords] = useState(0);
  const [totalBypasses, setTotalBypasses] = useState(0);
  const [activeTab, setActiveTab] = useState<"goals" | "badges" | "history">("goals");

  useEffect(() => {
    try {
      const savedGoals = localStorage.getItem("scholarmind_goals");
      const savedSessions = localStorage.getItem("scholarmind_sessions");

      if (savedGoals) setGoals(JSON.parse(savedGoals));
      if (savedSessions) {
        const parsed: DailySession[] = JSON.parse(savedSessions);
        setSessions(parsed);
        setTotalWords(parsed.reduce((a, d) => a + d.wordsHumanized, 0));
        setTotalBypasses(parsed.reduce((a, d) => a + d.bypassRuns, 0));

        // Calculate streak
        let streakCount = 0;
        const today = new Date().toDateString();
        const sortedDates = [...new Set(parsed.map(s => s.date))].sort().reverse();
        for (let i = 0; i < sortedDates.length; i++) {
          const d = new Date(sortedDates[i]);
          const expected = new Date();
          expected.setDate(expected.getDate() - i);
          if (d.toDateString() === expected.toDateString()) {
            streakCount++;
          } else break;
        }
        setStreak(streakCount);
      }
    } catch (e) {
      console.warn("Progress load error", e);
    }
  }, []);

  // Simulate today's activity from humanizer history
  useEffect(() => {
    try {
      const history = JSON.parse(localStorage.getItem("scholarmind_humanizer_history") || "[]");
      if (history.length > 0) {
        const todayWords = history.reduce((acc: number, h: any) => acc + (h.result?.split(/\s+/).length || 0), 0);
        const todayBypasses = history.filter((h: any) => h.mode?.includes("BYPASS")).length;

        const updatedGoals = goals.map(g => {
          if (g.id === "words_humanized") return { ...g, current: Math.min(g.target, todayWords) };
          if (g.id === "bypass_runs") return { ...g, current: Math.min(g.target, todayBypasses) };
          if (g.id === "documents") return { ...g, current: Math.min(g.target, history.length) };
          if (g.id === "paraphrase") return { ...g, current: Math.min(g.target, Math.floor(todayWords / 80)) };
          return g;
        });
        setGoals(updatedGoals);
      }
    } catch (e) {}
  }, []);

  const unlockedBadges = BADGES.filter(b => b.condition(sessions));

  const resetDayGoals = () => {
    const reset = goals.map(g => ({ ...g, current: 0 }));
    setGoals(reset);
    localStorage.setItem("scholarmind_goals", JSON.stringify(reset));
  };

  return (
    <div className="space-y-6">
      {/* Hero Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Words Humanized", value: totalWords.toLocaleString(), icon: <Wand2 className="w-5 h-5 text-indigo-500" />, color: "bg-indigo-50 border-indigo-200" },
          { label: "Total Bypass Runs", value: totalBypasses.toString(), icon: <Zap className="w-5 h-5 text-amber-500" />, color: "bg-amber-50 border-amber-200" },
          { label: "Day Streak 🔥", value: streak > 0 ? `${streak} days` : "Start today!", icon: <Flame className="w-5 h-5 text-rose-500" />, color: "bg-rose-50 border-rose-200" },
          { label: "Badges Earned", value: `${unlockedBadges.length} / ${BADGES.length}`, icon: <Trophy className="w-5 h-5 text-purple-500" />, color: "bg-purple-50 border-purple-200" },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`glass-card p-4 space-y-2 border ${stat.color}`}
          >
            <div className="flex items-center justify-between">
              {stat.icon}
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{stat.label}</span>
            </div>
            <p className="text-2xl font-black text-slate-900">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Tab Switcher */}
      <div className="flex bg-slate-100 p-1 rounded-2xl gap-1">
        {[
          { id: "goals", label: "📊 Today's Goals", icon: Target },
          { id: "badges", label: "🏆 Achievements", icon: Award },
          { id: "history", label: "📅 History", icon: Calendar },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${
              activeTab === tab.id ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* GOALS TAB */}
      {activeTab === "goals" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-black text-slate-500 uppercase tracking-wider">Today's Writing Goals</p>
            <button onClick={resetDayGoals} className="text-[11px] font-bold text-slate-400 hover:text-rose-500 flex items-center gap-1">
              <RefreshCw className="w-3 h-3" /> Reset Day
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {goals.map((goal, i) => {
              const pct = Math.min(100, Math.round((goal.current / goal.target) * 100));
              const done = pct >= 100;
              return (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.06 }}
                  className={`glass-card p-4 space-y-3 ${done ? "border-emerald-200 bg-emerald-50/30" : ""}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{goal.icon}</span>
                      <span className="text-xs font-bold text-slate-700">{goal.title}</span>
                    </div>
                    {done && <span className="px-2 py-0.5 bg-emerald-500 text-white text-[10px] font-black rounded-full">✓ DONE</span>}
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-slate-500">
                      <span>{goal.current.toLocaleString()} {goal.unit}</span>
                      <span>{goal.target.toLocaleString()} {goal.unit} target</span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.7, delay: i * 0.06 }}
                        className={`h-full rounded-full bg-gradient-to-r ${goal.color}`}
                      />
                    </div>
                    <p className="text-[10px] font-black text-right text-slate-400">{pct}% complete</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* BADGES TAB */}
      {activeTab === "badges" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {BADGES.map((badge, i) => {
            const unlocked = badge.condition(sessions);
            return (
              <motion.div
                key={badge.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.07 }}
                className={`glass-card p-4 text-center space-y-2 transition-all ${
                  unlocked ? "border-amber-200 bg-amber-50/30" : "opacity-50 grayscale"
                }`}
              >
                <span className="text-4xl">{badge.icon}</span>
                <p className="text-xs font-black text-slate-800">{badge.label}</p>
                <p className="text-[10px] text-slate-500">{badge.desc}</p>
                {unlocked ? (
                  <span className="inline-block px-2 py-0.5 bg-amber-500 text-white text-[10px] font-black rounded-full">UNLOCKED</span>
                ) : (
                  <span className="inline-block px-2 py-0.5 bg-slate-200 text-slate-500 text-[10px] font-bold rounded-full">LOCKED</span>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* HISTORY TAB */}
      {activeTab === "history" && (
        <div className="space-y-3">
          {sessions.length === 0 ? (
            <div className="text-center py-12 text-slate-400 space-y-2">
              <BookOpen className="w-10 h-10 mx-auto text-slate-300" />
              <p className="text-sm font-bold text-slate-500">No session history yet</p>
              <p className="text-xs text-slate-400">Start using the Humanizer & Paraphraser to record your progress.</p>
            </div>
          ) : (
            sessions.slice(0, 10).map((s, i) => (
              <div key={i} className="glass-card p-4 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className="text-lg">{s.streak ? "🔥" : "📝"}</span>
                  <div>
                    <p className="font-bold text-slate-700">{s.date}</p>
                    <p className="text-slate-400">{s.wordsHumanized} words • {s.bypassRuns} bypasses</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md font-bold">{s.wordsHumanized}w</span>
                  {s.streak && <span className="px-2 py-0.5 bg-amber-50 text-amber-600 rounded-md font-bold">Streak!</span>}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
