"use client";

import { 
  FileText, 
  Search, 
  Filter, 
  ArrowUpRight, 
  Sparkles, 
  Plus, 
  CheckCircle2, 
  Clock, 
  MoreVertical,
  BookOpen,
  MessageSquare,
  Loader2,
  Trash2,
  X as CloseIcon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";

export default function LiteratureReview() {
  const [activeTab, setActiveTab] = useState("all");
  const [reviews, setReviews] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTopic, setNewTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("scholarmind_reviews") || "[]");
    if (saved.length > 0) {
      setReviews(saved);
    } else {
      const initialData = [
        {
          id: 1,
          title: "Quantum Neural Networks: A Comprehensive Survey",
          status: "Completed",
          methods: "Systematic Review, Meta-analysis",
          findings: "Hybrid architectures outperform classical NN in specific optimization tasks.",
          citations: 24,
          lastModified: "2 hours ago"
        },
        {
          id: 2,
          title: "Ethical Implications of AI in Genetic Engineering",
          status: "In Progress",
          methods: "Case Studies, Ethical Framework Analysis",
          findings: "Identification of critical transparency gaps in CRISPR research protocols.",
          citations: 12,
          lastModified: "1 day ago"
        }
      ];
      setReviews(initialData);
      localStorage.setItem("scholarmind_reviews", JSON.stringify(initialData));
    }
  }, []);

  const handleCreateReview = async () => {
    if (!newTopic) return;
    setIsGenerating(true);

    try {
      const savedKeys = JSON.parse(localStorage.getItem("scholarmind_api_keys") || "{}");
      const userKey = savedKeys.gemini;

      const response = await fetch("/api/writer", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-api-key": userKey || ""
        },
        body: JSON.stringify({ 
          text: `Generate a brief literature review synthesis for the topic: ${newTopic}. Return a JSON with "methods" (string) and "findings" (string).` 
        }),
      });

      const data = await response.json();
      const cleanedResult = data.result.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleanedResult);

      const newReview = {
        id: Date.now(),
        title: newTopic,
        status: "Draft",
        methods: parsed.methods || "AI Synthesis",
        findings: parsed.findings || "Review pending full analysis.",
        citations: 0,
        lastModified: "Just now"
      };

      const updated = [newReview, ...reviews];
      setReviews(updated);
      localStorage.setItem("scholarmind_reviews", JSON.stringify(updated));
      setIsModalOpen(false);
      setNewTopic("");
    } catch (error) {
      console.error("Review generation failed:", error);
      alert("Failed to generate review. Please check your API key.");
    } finally {
      setIsGenerating(false);
    }
  };

  const deleteReview = (id: number) => {
    const updated = reviews.filter(r => r.id !== id);
    setReviews(updated);
    localStorage.setItem("scholarmind_reviews", JSON.stringify(updated));
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Literature Review</h1>
            <p className="text-sm text-slate-500 font-medium">Manage and synthesize your academic bibliography.</p>
          </div>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-slate-50 transition-all">
            <Filter className="w-4 h-4" />
            Filters
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 premium-gradient text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-indigo-500/20 hover:scale-105 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            New Review
          </button>
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Start New Review"
        icon={<FileText className="w-5 h-5 text-indigo-500" />}
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Research Topic / DOI</label>
            <input 
              type="text" 
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              placeholder="e.g., Impact of mRNA vaccines on long-term immunity"
              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>
          <button 
            onClick={handleCreateReview}
            disabled={!newTopic || isGenerating}
            className="w-full py-4 premium-gradient text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Generate Synthesis
          </button>
        </div>
      </Modal>

      {/* Synthesis AI Card */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass-card p-6 md:p-10 bg-slate-900 text-white relative overflow-hidden"
      >
        <div className="relative z-10 space-y-6 max-w-2xl">
          <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500/20 text-indigo-400 rounded-full w-fit">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase tracking-widest">AI Synthesis Engine</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight leading-tight">
            Generate your Literature Review synthesis with AI
          </h2>
          <p className="text-slate-400 font-medium text-sm leading-relaxed">
            Our Gemini-powered engine analyzes your library, extracts key themes, and generates a structured synthesis with proper citations.
          </p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-500 transition-all flex items-center justify-center gap-2"
          >
            Synthesize Workspace
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
        {/* Decoration */}
        <div className="absolute right-0 top-0 w-1/3 h-full opacity-20 hidden lg:block">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-indigo-600 rounded-full blur-[100px]" />
          <div className="h-full flex items-center justify-center">
            <BookOpen className="w-48 h-48 text-indigo-400 opacity-20" />
          </div>
        </div>
      </motion.div>

      {/* Review Table */}
      <div className="glass-card overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button className="text-xs font-bold text-indigo-600 uppercase tracking-widest border-b-2 border-indigo-600 pb-1">All Reviews</button>
            <button className="text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-all pb-1">Published</button>
            <button className="text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-all pb-1">Archived</button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Research Paper / Topic</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Methodology</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Key Findings</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Citations</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {reviews.map((review) => (
                <tr key={review.id} className="hover:bg-slate-50 transition-all group">
                  <td className="px-8 py-6">
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{review.title}</p>
                      <p className="text-[10px] text-slate-400 font-medium">Modified {review.lastModified}</p>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                      review.status === "Completed" ? "bg-emerald-50 text-emerald-600" : 
                      review.status === "In Progress" ? "bg-indigo-50 text-indigo-600" : 
                      "bg-slate-100 text-slate-500"
                    }`}>
                      {review.status === "Completed" ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                      {review.status}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-xs text-slate-600 font-medium max-w-[200px]">{review.methods}</p>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-xs text-slate-600 font-medium max-w-[300px] line-clamp-2">{review.findings}</p>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <span className="text-sm font-bold text-slate-900">{review.citations}</span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => deleteReview(review.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-white rounded-lg transition-all shadow-sm"
                      >
                        <Trash2 className="w-4 h-4 text-slate-400" />
                      </button>
                      <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-all shadow-sm">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
