"use client";

import { 
  BarChart3, 
  Sparkles, 
  Layers, 
  Globe, 
  Database, 
  Activity, 
  Box, 
  Rotate3d,
  Maximize2,
  Settings2,
  RefreshCcw,
  Zap,
  LayoutGrid
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { 
  ResponsiveContainer, 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  ZAxis, 
  Tooltip, 
  Legend,
  Cell,
  PieChart,
  Pie
} from "recharts";

const mockScatterData = Array.from({ length: 20 }, (_, i) => ({
  x: Math.random() * 100,
  y: Math.random() * 100,
  z: Math.random() * 400,
  name: `Sample ${i + 1}`,
  cluster: Math.floor(Math.random() * 3)
}));

const COLORS = ["#6366f1", "#10b981", "#f43f5e", "#f59e0b"];

export default function VisualizerPage() {
  const [activeTab, setActiveTab] = useState<"3d" | "cluster" | "geo">("3d");
  const [isRotating, setIsRotating] = useState(true);

  return (
    <div className="space-y-8 p-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 premium-gradient rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Rotate3d className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Scientific Visualizer</h1>
            <p className="text-sm text-slate-500 font-medium">Interactive 3D rendering and research visualization.</p>
          </div>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-slate-50 transition-all">
            <RefreshCcw className="w-4 h-4" />
            Re-Cluster
          </button>
          <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl">
            <Sparkles className="w-4 h-4" />
            AI Projection
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-3 space-y-6">
           <div className="glass-panel p-8 space-y-8 shadow-xl">
             <div className="space-y-4">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Visual Mode</p>
               <div className="space-y-2">
                 {[
                   { id: "3d", label: "3D Molecular Path", icon: Box },
                   { id: "cluster", label: "Cluster Analysis", icon: LayoutGrid },
                   { id: "geo", label: "Geospatial Heatmap", icon: Globe },
                 ].map((mode) => (
                   <button 
                    key={mode.id}
                    onClick={() => setActiveTab(mode.id as any)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${activeTab === mode.id ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
                   >
                     <mode.icon className="w-4 h-4" />
                     {mode.label}
                   </button>
                 ))}
               </div>
             </div>

             <div className="space-y-4 pt-8 border-t border-slate-50">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Parameters</p>
               <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase">
                      <span>Opacity</span>
                      <span>85%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full w-[85%] bg-indigo-600 rounded-full" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase">
                      <span>Refraction</span>
                      <span>2.4</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full w-[40%] bg-emerald-600 rounded-full" />
                    </div>
                  </div>
               </div>
             </div>

             <button 
              onClick={() => setIsRotating(!isRotating)}
              className={`w-full py-4 rounded-[1.5rem] border flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all ${isRotating ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-slate-50 border-slate-100 text-slate-400'}`}
             >
               <Rotate3d className={`w-4 h-4 ${isRotating ? 'animate-spin' : ''}`} />
               Auto-Rotate: {isRotating ? 'ON' : 'OFF'}
             </button>
           </div>
        </div>

        {/* Main Canvas */}
        <div className="lg:col-span-9 space-y-6">
           <div className="glass-panel min-h-[600px] bg-slate-950 rounded-[3rem] overflow-hidden relative flex items-center justify-center border-none shadow-2xl">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.15),transparent)]" />
              
              <AnimatePresence mode="wait">
                {activeTab === '3d' ? (
                  <motion.div 
                    key="3d-viewer"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="relative w-full h-full flex items-center justify-center overflow-hidden"
                  >
                    {/* Simulated 3D Molecule with CSS */}
                    <div className="relative w-48 h-48 md:w-80 md:h-80 perspective-1000">
                      <motion.div 
                        animate={isRotating ? { rotateX: [0, 360], rotateY: [0, 360], rotateZ: [0, 180] } : {}}
                        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                        className="w-full h-full relative transform-style-3d"
                      >
                         {/* Core Atom - Large Nucleus */}
                         <div className="absolute inset-0 m-auto w-16 h-16 bg-indigo-600 rounded-full blur-[1px] shadow-[0_0_50px_rgba(99,102,241,1)] z-20 flex items-center justify-center">
                            <div className="w-8 h-8 bg-indigo-400/30 rounded-full animate-ping" />
                         </div>
                         
                         {/* Orbiting Atoms - Ring 1 */}
                         {[0, 60, 120, 180, 240, 300].map((deg, i) => (
                           <div 
                             key={`r1-${i}`}
                             className="absolute inset-0 m-auto w-6 h-6 bg-emerald-400 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.9)] border border-white/20"
                             style={{ transform: `rotateY(${deg}deg) rotateX(45deg) translateZ(120px)` }}
                           />
                         ))}

                         {/* Orbiting Atoms - Ring 2 */}
                         {[30, 90, 150, 210, 270, 330].map((deg, i) => (
                           <div 
                             key={`r2-${i}`}
                             className="absolute inset-0 m-auto w-5 h-5 bg-rose-400 rounded-full shadow-[0_0_20px_rgba(244,63,94,0.9)] border border-white/20"
                             style={{ transform: `rotateX(${deg}deg) rotateZ(45deg) translateZ(160px)` }}
                           />
                         ))}

                         {/* Connection Lines simulation */}
                         <div className="absolute inset-0 m-auto w-[300px] h-[1px] bg-indigo-500/10 border-t border-dashed border-indigo-500/20" />
                         <div className="absolute inset-0 m-auto w-[1px] h-[300px] bg-indigo-500/10 border-l border-dashed border-indigo-500/20" />
                      </motion.div>
                    </div>

                    <div className="absolute top-12 right-12 text-right space-y-2">
                       <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] block">Real-time Simulation</span>
                       <div className="flex justify-end gap-1">
                          {[...Array(5)].map((_, i) => <div key={i} className="w-2 h-2 bg-indigo-500/30 rounded-full animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />)}
                       </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="chart-viewer"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.05 }}
                    className="w-full h-[550px] relative z-10"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                       <ScatterChart margin={{ top: 40, right: 40, bottom: 40, left: 40 }}>
                          <XAxis type="number" dataKey="x" hide />
                          <YAxis type="number" dataKey="y" hide />
                          <ZAxis type="number" dataKey="z" range={[50, 400]} />
                          <Tooltip 
                            cursor={{ strokeDasharray: '3 3' }} 
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem', color: '#fff' }}
                          />
                          <Scatter name="Research Particles" data={mockScatterData}>
                             {mockScatterData.map((entry, index) => (
                               <Cell key={`cell-${index}`} fill={COLORS[entry.cluster]} />
                             ))}
                          </Scatter>
                       </ScatterChart>
                    </ResponsiveContainer>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* HUD Controls */}
              <div className="absolute top-8 left-8 flex items-center gap-4">
                 <div className="px-4 py-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full flex items-center gap-3">
                   <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                   <span className="text-[10px] font-black text-white uppercase tracking-widest">3D Pipeline: Active</span>
                 </div>
                 <div className="px-4 py-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full flex items-center gap-3 text-white">
                   <span className="text-[10px] font-black uppercase tracking-widest">Clusters: 4 Detected</span>
                 </div>
              </div>

              <div className="absolute bottom-8 right-8 flex items-center gap-3">
                <button className="p-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl text-white hover:bg-white/10 transition-all"><Settings2 className="w-4 h-4" /></button>
                <button className="p-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl text-white hover:bg-white/10 transition-all"><Maximize2 className="w-4 h-4" /></button>
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-panel p-6 bg-indigo-900 text-white flex items-center justify-between shadow-xl">
                 <div className="space-y-1">
                   <div className="flex items-center gap-2 text-indigo-400">
                     <Zap className="w-4 h-4" />
                     <span className="text-[10px] font-black uppercase tracking-widest">AI Visualization Hack</span>
                   </div>
                   <h3 className="text-base font-bold">Enhance Point Cloud Resolution</h3>
                   <p className="text-xs text-indigo-200 font-medium">Use Gemini Vision to extrapolate missing data points in your 3D scatter plot.</p>
                 </div>
                 <button className="px-5 py-2.5 bg-white text-indigo-900 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-50 transition-all">Enable</button>
              </div>

              <div className="glass-panel p-6 flex items-center justify-between border-slate-100 shadow-md">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-indigo-600">
                    <Database className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Export as PLY/OBJ</h3>
                    <p className="text-xs text-slate-500 font-medium">Compatible with Blender & Unity.</p>
                  </div>
                </div>
                <button className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-slate-400 hover:text-indigo-600 transition-all">
                   <Activity className="w-4 h-4" />
                </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
