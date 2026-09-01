"use client";

import { 
  NotebookPen, 
  Search, 
  Plus, 
  Trash2, 
  MoreVertical, 
  Save, 
  Sparkles, 
  ChevronRight,
  FileText,
  Pin,
  Clock,
  ArrowUpRight,
  Zap,
  BookOpen
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

const mockNotes = [
  { id: 1, title: "Neural Network Architecture Notes", content: "Discussing the impact of transformer layers on research speed...", date: "Just now", pinned: true, category: "AI Research" },
  { id: 2, title: "Meeting with Dr. Smith - Lab Results", content: "The experimental data suggests a 15% increase in efficiency...", date: "2 hours ago", pinned: false, category: "Lab Notes" },
  { id: 3, title: "Bibliography Draft - Quantum Gravity", content: "Need to include the latest paper from Nature (2024)...", date: "Yesterday", pinned: false, category: "Writing" },
];

export default function NotesPage() {
  const [activeNote, setActiveNote] = useState(mockNotes[0]);
  const [searchTerm, setSearchTerm] = useState("");
  const [snippets, setSnippets] = useState([
    { id: 1, text: "The convergence of quantum and neural systems...", source: "Nature 2024" },
    { id: 2, text: "Lattice-based cryptography remains the gold standard...", source: "IEEE Survey" }
  ]);

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-4rem)] -m-6 overflow-hidden bg-slate-50/20">
      {/* Column 1: Collections & Daily Plan */}
      <div className="hidden md:flex w-[320px] bg-white border-r border-slate-100 flex-col h-full">
        <div className="p-6 border-b border-slate-50">
          <div className="flex items-center justify-between mb-6">
             <h1 className="text-xl font-black text-slate-900 tracking-tight">Smart Notes</h1>
             <button className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Plus className="w-4 h-4" /></button>
          </div>
          <div className="space-y-4">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Daily Research Plan</p>
            <div className="space-y-2">
              {["Review Transformer Paper", "Clean CSV Datasets", "Export 3D Visuals"].map((task, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="w-4 h-4 border-2 border-indigo-200 rounded-md" />
                  <span className="text-xs font-bold text-slate-600">{task}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
          <p className="px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Collections</p>
          {mockNotes.map((note) => (
            <button 
              key={note.id}
              onClick={() => setActiveNote(note)}
              className={`w-full text-left p-4 rounded-2xl transition-all ${activeNote.id === note.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'hover:bg-slate-50 text-slate-600'}`}
            >
              <h3 className="text-xs font-bold truncate">{note.title}</h3>
              <p className={`text-[10px] mt-1 truncate ${activeNote.id === note.id ? 'text-indigo-100' : 'text-slate-400'}`}>{note.content}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Column 2: Editor */}
      <div className="flex-1 flex flex-col h-full bg-white relative">
        <div className="p-6 border-b border-slate-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
           <div>
             <h2 className="text-lg font-bold text-slate-900">{activeNote.title}</h2>
             <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Edited 5m ago • 1,240 Words</p>
           </div>
           <div className="flex items-center gap-2 w-full sm:w-auto">
             <button className="flex-1 sm:flex-none px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-indigo-600 transition-all">Save Note</button>
             <button className="p-2 text-slate-400 hover:text-indigo-600"><Sparkles className="w-5 h-5" /></button>
           </div>
        </div>
        <div className="flex-1 p-6 md:p-10 overflow-y-auto custom-scrollbar">
           <textarea 
             className="w-full h-full bg-transparent resize-none focus:outline-none text-slate-700 font-medium leading-relaxed text-base md:text-lg"
             placeholder="Start your research notes here..."
             defaultValue={activeNote.content}
           />
        </div>
      </div>

      {/* Column 3: Research Snippets Hub (Copy/Paste) */}
      <div className="hidden xl:flex w-[300px] bg-slate-50 border-l border-slate-100 flex-col h-full">
        <div className="p-6 border-b border-slate-100">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Research Snippets Hub</p>
           <div className="p-4 bg-indigo-900 text-white rounded-2xl space-y-2">
              <Zap className="w-5 h-5 text-indigo-400" />
              <p className="text-xs font-bold leading-tight">Paste anything from Google Scholar here to auto-cite.</p>
           </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
           {snippets.map(s => (
             <div key={s.id} className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm space-y-3 group hover:border-indigo-300 transition-all">
                <p className="text-[10px] text-slate-600 font-medium leading-relaxed italic">"{s.text}"</p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                   <span className="text-[9px] font-black text-indigo-600 uppercase">{s.source}</span>
                   <button className="p-1.5 text-slate-300 hover:text-indigo-600 transition-all"><Plus className="w-3.5 h-3.5" /></button>
                </div>
             </div>
           ))}
           <div className="p-4 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-center space-y-2 opacity-50">
              <FileText className="w-6 h-6 text-slate-300" />
              <p className="text-[10px] font-bold text-slate-400 uppercase">Paste to save snippet</p>
           </div>
        </div>
      </div>
    </div>
  );
}
