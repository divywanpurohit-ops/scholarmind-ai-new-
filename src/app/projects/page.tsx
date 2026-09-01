"use client";

import { 
  FolderKanban, 
  Plus, 
  MoreVertical, 
  Users, 
  Calendar, 
  ChevronRight,
  FileText,
  Database,
  Search,
  LayoutGrid,
  List,
  Sparkles,
  PieChart
} from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

const mockProjects = [
  { id: 1, name: "Neural Plasticity Study", status: "Active", progress: 65, team: 3, deadline: "May 24", icon: Sparkles, color: "bg-indigo-600" },
  { id: 2, name: "Genomic Sequencing V2", status: "Paused", progress: 30, team: 5, deadline: "June 12", icon: Database, color: "bg-emerald-600" },
  { id: 3, name: "COVID-19 Impact Review", status: "Active", progress: 90, team: 2, deadline: "May 05", icon: FileText, color: "bg-rose-600" },
];

export default function ProjectsPage() {
  const [view, setView] = useState<"grid" | "list">("grid");

  return (
    <div className="space-y-8 p-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 premium-gradient rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <FolderKanban className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Research Projects</h1>
            <p className="text-sm text-slate-500 font-medium">Manage and collaborate on multi-disciplinary academic research.</p>
          </div>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20">
          <Plus className="w-4 h-4" />
          Create Project
        </button>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: "Total Projects", val: "12", icon: FolderKanban, color: "text-indigo-600", bg: "bg-indigo-50" },
          { label: "Active Research", val: "08", icon: Sparkles, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Completed", val: "04", icon: PieChart, color: "text-rose-600", bg: "bg-rose-50" },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-panel p-6 flex items-center gap-6"
          >
            <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center shadow-sm`}>
              <stat.icon className="w-7 h-7" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-2xl font-black text-slate-900">{stat.val}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between glass-panel p-4 rounded-3xl shadow-sm">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setView("grid")}
            className={`p-2.5 rounded-xl transition-all ${view === "grid" ? "bg-white text-indigo-600 shadow-sm border border-slate-100" : "text-slate-400 hover:text-slate-600"}`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setView("list")}
            className={`p-2.5 rounded-xl transition-all ${view === "list" ? "bg-white text-indigo-600 shadow-sm border border-slate-100" : "text-slate-400 hover:text-slate-600"}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search projects..." 
            className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-medium focus:outline-none"
          />
        </div>
      </div>

      {/* Grid View */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {mockProjects.map((project, i) => (
          <motion.div 
            key={project.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="glass-panel p-8 group hover:border-indigo-300 transition-all shadow-xl relative overflow-hidden"
          >
            <div className="flex items-start justify-between mb-8">
              <div className={`w-14 h-14 ${project.color} rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform`}>
                <project.icon className="w-7 h-7 text-white" />
              </div>
              <button className="p-2 text-slate-300 hover:text-slate-600 transition-colors">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-widest ${project.status === 'Active' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                    {project.status}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">ID: SCH-{project.id}00</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{project.name}</h3>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-slate-500">Progress</span>
                  <span className="text-slate-900">{project.progress}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${project.progress}%` }}
                    className={`h-full ${project.color} rounded-full`}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                <div className="flex items-center gap-3">
                   <div className="flex items-center gap-1 text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                     <Users className="w-3.5 h-3.5" />
                     {project.team} Scholars
                   </div>
                   <div className="flex items-center gap-1 text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                     <Calendar className="w-3.5 h-3.5" />
                     {project.deadline}
                   </div>
                </div>
                <button className="w-8 h-8 rounded-full bg-slate-50 hover:bg-indigo-600 hover:text-white flex items-center justify-center transition-all">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
