"use client";

import { 
  Bookmark, 
  Search, 
  Filter, 
  MoreVertical, 
  ExternalLink, 
  Trash2, 
  FolderPlus,
  FileText,
  Globe,
  Video,
  Clock,
  Sparkles,
  Loader2,
  RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

const mockBookmarks = [
  { id: 1, title: "Quantum Computing in Drug Discovery", type: "Paper", date: "2 mins ago", url: "nature.com/articles/s41586", category: "Quantum Physics" },
  { id: 2, title: "Deep Learning for Genomic Analysis", type: "Web", date: "1 hour ago", url: "genomics-today.com/dl", category: "Genomics" },
  { id: 3, title: "Molecular Dynamics Simulation - Tutorial", type: "Video", date: "Yesterday", url: "youtube.com/watch?v=v123", category: "Simulations" },
  { id: 4, title: "CRISPR-Cas9 Ethics Review 2024", type: "Paper", date: "2 days ago", url: "ethics.sci/review/2024", category: "Bio-Ethics" },
];

export default function BookmarksPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [bookmarks, setBookmarks] = useState(mockBookmarks);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("scholarmind_bookmarks");
    if (saved) {
      setBookmarks(JSON.parse(saved));
    }
  }, []);

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      const newItems = [
        { id: Date.now(), title: "Advancements in CRISPR-Cas9 (from Google Scholar)", type: "Paper", date: "Just now", url: "scholar.google.com/papers/1", category: "Genetics" },
        ...bookmarks
      ];
      setBookmarks(newItems);
      localStorage.setItem("scholarmind_bookmarks", JSON.stringify(newItems));
      setIsSyncing(false);
    }, 2000);
  };

  const deleteBookmark = (id: number) => {
    const updated = bookmarks.filter(b => b.id !== id);
    setBookmarks(updated);
    localStorage.setItem("scholarmind_bookmarks", JSON.stringify(updated));
  };

  return (
    <div className="space-y-8 p-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 premium-gradient rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Bookmark className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Research Bookmarks</h1>
            <p className="text-sm text-slate-500 font-medium">Synced with Google Scholar, arXiv, and your search history.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleSync}
            disabled={isSyncing}
            className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm"
          >
            {isSyncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            {isSyncing ? "Syncing..." : "Sync Scholar"}
          </button>
          <button className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20">
            <FolderPlus className="w-4 h-4" />
            New Collection
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between glass-panel p-4 rounded-3xl shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search your bookmarks..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <button className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-slate-500 hover:text-indigo-600 transition-all">
            <Filter className="w-4 h-4" />
          </button>
          <div className="h-8 w-px bg-slate-100 mx-2" />
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2">{bookmarks.length} Items</span>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {bookmarks.map((bookmark, i) => (
            <motion.div 
              key={bookmark.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: i * 0.1 }}
              className="glass-panel p-6 group hover:border-indigo-200 transition-all shadow-md relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Sparkles className="w-16 h-16 text-indigo-600" />
              </div>

              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  bookmark.type === 'Paper' ? 'bg-indigo-50 text-indigo-600' : 
                  bookmark.type === 'Web' ? 'bg-emerald-50 text-emerald-600' : 
                  'bg-rose-50 text-rose-600'
                }`}>
                  {bookmark.type === 'Paper' ? <FileText className="w-5 h-5" /> : 
                   bookmark.type === 'Web' ? <Globe className="w-5 h-5" /> : 
                   <Video className="w-5 h-5" />}
                </div>
                <div className="flex items-center gap-1">
                  <button className="p-2 text-slate-300 hover:text-indigo-600 transition-all"><ExternalLink className="w-4 h-4" /></button>
                  <button onClick={() => deleteBookmark(bookmark.id)} className="p-2 text-slate-300 hover:text-rose-500 transition-all"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px] font-bold uppercase tracking-widest">{bookmark.category}</span>
                  <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                    <Clock className="w-3 h-3" />
                    {bookmark.date}
                  </div>
                </div>
                <h3 className="text-lg font-bold text-slate-900 leading-tight group-hover:text-indigo-600 transition-colors">{bookmark.title}</h3>
                <p className="text-xs text-slate-400 font-mono truncate">{bookmark.url}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between">
                <button className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline">Open in Workspace</button>
                <div className="flex -space-x-2">
                  {[1, 2].map(j => (
                    <div key={j} className="w-6 h-6 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-500">
                      U{j}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {bookmarks.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 space-y-6">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
            <Bookmark className="w-10 h-10 text-slate-300" />
          </div>
          <div className="text-center">
            <h3 className="text-xl font-bold text-slate-900">No Bookmarks Found</h3>
            <p className="text-sm text-slate-500">Start saving research papers and links to see them here.</p>
          </div>
        </div>
      )}
    </div>
  );
}
