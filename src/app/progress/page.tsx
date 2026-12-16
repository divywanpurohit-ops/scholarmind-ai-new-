"use client";

import ProgressDashboard from "@/components/ProgressDashboard";
import { Trophy, TrendingUp } from "lucide-react";

export default function ProgressPage() {
  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4 pb-4 border-b border-slate-200">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/25">
          <Trophy className="w-6 h-6 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Progress Dashboard</h1>
            <span className="px-2.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-black rounded-md uppercase tracking-wider">Leaderboard</span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">Track your writing goals, streaks, and unlock achievement badges.</p>
        </div>
      </div>

      <ProgressDashboard />
    </div>
  );
}
