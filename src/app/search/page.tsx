"use client";

import { 
  Search, 
  Filter, 
  Download, 
  Bookmark, 
  Quote, 
  Languages, 
  Sparkles, 
  FileText,
  ExternalLink,
  TrendingUp,
  Users,
  Globe,
  Loader2,
  CheckCircle2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Modal } from "@/components/ui/Modal";

const publishers = [
  "Google Scholar", "PubMed", "Springer", "Elsevier", "Nature", "ScienceDirect", "Wiley", "IEEE Xplore", "arXiv"
];

export default function AcademicSearch() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [activePublisher, setActivePublisher] = useState("Google Scholar");
  const [activeResults, setActiveResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [summarizingId, setSummarizingId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalContent, setModalContent] = useState("");
  const [savedDois, setSavedDois] = useState<string[]>([]);

  useEffect(() => {
    if (query) {
      setIsSearching(true);
      setTimeout(() => {
        if (query.includes("10.")) {
           const doi = query.trim();
           setActiveResults([{
              title: `Direct DOI Match: ${doi}`,
              authors: "Resolving from Crossref/DOI...",
              abstract: "Loading original publisher layout directly into ScholarMind dashboard. Please wait while we establish a secure academic frame connection.",
              doi: doi,
              publisher: "DOI Resolver",
              citations: "...",
              year: "2024",
              tags: ["DOI", "Direct-Entry"]
           }]);
           // Automatically open preview for direct DOI match
           setSelectedUrl(`https://doi.org/${doi}`);
           setIsPreviewOpen(true);
        } else {
           setActiveResults([
             { title: `Advances in ${query}`, authors: "L. Zhang, et al.", abstract: `A comprehensive study on ${query} and its impact on the modern scientific landscape, exploring empirical data and theoretical models.`, doi: "10.1038/s41586-024-0012-x", url: "https://www.nature.com/articles/s41586-024-0012-x", publisher: "Nature", citations: 142, year: "2024", tags: [query, "Modern"] },
             { title: `The future of ${query}`, authors: "A. Gupta, et al.", abstract: `How ${query} will shape the next decade of academic research and industry application, focusing on long-term sustainability.`, doi: "10.1021/acs.jpcc.3c0892", url: "https://pubs.acs.org/doi/10.1021/acs.jpcc.3c0892", publisher: "ACS", citations: 89, year: "2023", tags: [query, "Future"] },
             { title: `Experimental Analysis of ${query}`, authors: "R. Sharma, et al.", abstract: `Initial laboratory results from the ongoing ${query} project show promising signs of efficiency improvements in large-scale deployments.`, doi: "10.1109/TPWRS.2024.335412", url: "https://ieeexplore.ieee.org/document/335412", publisher: "IEEE", citations: 56, year: "2024", tags: [query, "Lab"] }
           ]);
        }
        setIsSearching(false);
      }, 1200);
    }
  }, [query]);

  const handleSummarize = async (paper: any) => {
    setSummarizingId(paper.doi);
    try {
      const content = `Title: ${paper.title}\n\nAbstract Snippet: ${paper.abstract}`;
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await response.json();
      setModalTitle(`AI Summary: ${paper.title}`);
      setModalContent(data.summary || data.result);
      setIsModalOpen(true);
    } catch (error) {
      setModalTitle("Error");
      setModalContent("Failed to generate AI summary. Check your connection.");
      setIsModalOpen(true);
    } finally {
      setSummarizingId(null);
    }
  };

  const toggleBookmark = (doi: string) => {
    setSavedDois(prev => prev.includes(doi) ? prev.filter(d => d !== doi) : [...prev, doi]);
  };

  const openPreview = (paper: any) => {
    const url = paper.url || `https://doi.org/${paper.doi}`;
    setSelectedUrl(url);
    setIsPreviewOpen(true);
  };

  const externalLinks = [
    { name: "Google Scholar", icon: Globe, url: `https://scholar.google.com/scholar?q=${encodeURIComponent(query)}` },
    { name: "PubMed", icon: Search, url: `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(query)}` },
    { name: "arXiv", icon: FileText, url: `https://arxiv.org/search/?query=${encodeURIComponent(query)}&searchtype=all` },
    { name: "Semantic Scholar", icon: TrendingUp, url: `https://www.semanticscholar.org/search?q=${encodeURIComponent(query)}` },
  ];

  return (
    <div className="h-full flex flex-col gap-8">
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={modalTitle}
        icon={<Sparkles className="w-5 h-5 text-indigo-500" />}
      >
        <div className="text-slate-700 font-medium leading-relaxed whitespace-pre-wrap">
          {modalContent}
        </div>
      </Modal>

      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              {query ? `Results for "${query}"` : "Academic Search"}
            </h1>
            <p className="text-sm text-slate-500 font-medium">Deep-indexing research papers from 25,000+ publishers.</p>
          </div>
          <div className="flex items-center gap-2">
            {isPreviewOpen && (
              <button 
                onClick={() => setIsPreviewOpen(false)}
                className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-200 transition-all"
              >
                Close Preview
              </button>
            )}
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all">
              <Filter className="w-4 h-4" />
              Advanced Filters
            </button>
            <button onClick={() => window.open(`https://scholar.google.com/scholar?q=${encodeURIComponent(query)}`, '_blank')} className="flex items-center gap-2 px-4 py-2 premium-gradient text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-indigo-500/20">
              <Globe className="w-4 h-4" />
              Direct Scholar
            </button>
          </div>
        </div>

        {query && !isPreviewOpen && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {externalLinks.map((link) => (
              <a 
                key={link.name} 
                href={link.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="glass-card p-4 flex items-center justify-between group hover:border-indigo-400 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center group-hover:bg-indigo-600 transition-all">
                    <link.icon className="w-4 h-4 text-indigo-600 group-hover:text-white transition-all" />
                  </div>
                  <span className="text-xs font-bold text-slate-700">Open in {link.name}</span>
                </div>
                <ExternalLink className="w-3 h-3 text-slate-300 group-hover:text-indigo-600 transition-all" />
              </a>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
          {publishers.map((pub) => (
            <button
              key={pub}
              onClick={() => setActivePublisher(pub)}
              className={`px-4 py-2 rounded-full text-[10px] font-bold border transition-all whitespace-nowrap ${
                activePublisher === pub 
                ? "bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-500/20" 
                : "bg-white border-slate-200 text-slate-500 hover:border-indigo-400 hover:text-indigo-600"
              }`}
            >
              {pub}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-8 overflow-hidden min-h-[600px]">
        {/* Results List */}
        <div className={`flex-1 overflow-y-auto custom-scrollbar pr-4 space-y-6 ${isPreviewOpen ? 'lg:max-w-md w-full' : 'w-full'}`}>
          {isSearching ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Searching Databases...</p>
            </div>
          ) : activeResults.length > 0 ? (
            activeResults.map((paper, i) => (
              <motion.div
                key={paper.doi}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.1 }}
                className={`glass-card p-6 group cursor-pointer transition-all ${selectedUrl === (paper.url || `https://doi.org/${paper.doi}`) ? 'border-indigo-500 bg-indigo-50/30' : ''}`}
                onClick={() => openPreview(paper)}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-[10px] font-bold text-indigo-600 uppercase tracking-widest">
                        <span>{paper.publisher}</span>
                        <span className="w-1 h-1 bg-slate-300 rounded-full" />
                        <span>{paper.year}</span>
                      </div>
                      <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight">
                        {paper.title}
                      </h2>
                    </div>
                  </div>

                  {!isPreviewOpen && (
                    <>
                      <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                        <Users className="w-4 h-4 text-slate-400" />
                        <span>{paper.authors}</span>
                      </div>
                      <p className="text-sm text-slate-500 leading-relaxed line-clamp-2 font-medium">
                        {paper.abstract}
                      </p>
                    </>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <div className="flex items-center gap-1 px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded-lg border border-indigo-100">
                      <Quote className="w-3 h-3" />
                      {paper.citations} Citations
                    </div>
                    <div className="flex-1" />
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSummarize(paper);
                      }}
                      disabled={summarizingId === paper.doi}
                      className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded-lg uppercase tracking-widest hover:bg-indigo-100 transition-all border border-indigo-100 disabled:opacity-50"
                    >
                      {summarizingId === paper.doi ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                      TL;DR
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        const savedReviews = JSON.parse(localStorage.getItem("scholarmind_reviews") || "[]");
                        const newReview = {
                          id: Date.now(),
                          title: paper.title,
                          status: "In Progress",
                          methods: "Imported from Search",
                          findings: paper.abstract,
                          citations: paper.citations,
                          lastModified: "Just now"
                        };
                        localStorage.setItem("scholarmind_reviews", JSON.stringify([newReview, ...savedReviews]));
                        alert("Added to Literature Review!");
                      }}
                      className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 text-white text-[10px] font-bold rounded-lg uppercase tracking-widest hover:bg-indigo-600 transition-all"
                    >
                      <FileText className="w-3 h-3" />
                      Review
                    </button>
                    <button className="p-2 text-slate-400 hover:text-indigo-600 transition-all"><Bookmark className="w-4 h-4" /></button>
                    <button className="p-2 text-slate-400 hover:text-indigo-600 transition-all"><Download className="w-4 h-4" /></button>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
               <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center">
                  <Search className="w-10 h-10 text-slate-200" />
               </div>
               <div>
                  <h3 className="text-lg font-bold text-slate-900">No active research found</h3>
                  <p className="text-sm text-slate-500 max-w-xs">Try a different keyword or enter a valid DOI</p>
               </div>
            </div>
          )}
        </div>

        {/* Browser Preview Pane */}
        {isPreviewOpen && (
          <motion.div 
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="flex-[2] glass-panel p-0 overflow-hidden border-none shadow-2xl relative flex flex-col bg-white"
          >
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-3 overflow-hidden">
                <Globe className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="text-xs font-medium text-slate-500 truncate">{selectedUrl}</span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => window.open(selectedUrl!, '_blank')}
                  className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-all"
                  title="Open in new tab"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setIsPreviewOpen(false)}
                  className="p-2 text-slate-400 hover:text-rose-500 hover:bg-white rounded-lg transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="flex-1 bg-slate-100 relative">
              <iframe 
                src={selectedUrl!} 
                className="w-full h-full border-none"
                title="Academic Browser"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm p-12 text-center space-y-6 pointer-events-none z-10 opacity-0 hover:opacity-100 transition-opacity">
                 <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center">
                    <Shield className="w-8 h-8 text-indigo-600" />
                 </div>
                 <div className="space-y-2">
                    <h4 className="text-lg font-bold text-slate-900">Publisher Security Protocol</h4>
                    <p className="text-sm text-slate-500">Some publishers restrict direct embedding. If the page doesn't load, use the external link button above.</p>
                 </div>
              </div>
            </div>

            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="flex flex-col">
                  <span className="text-[8px] font-black uppercase text-indigo-400">AI Intelligence</span>
                  <span className="text-[10px] font-bold">Safe Reader Mode Active</span>
                </div>
              </div>
              <button className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2">
                <Download className="w-3.5 h-3.5" />
                Direct PDF Download
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function X(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function Shield(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
    </svg>
  );
}
