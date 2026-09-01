"use client";

import { 
  Bot, 
  Send, 
  Paperclip, 
  Sparkles, 
  MessageSquare, 
  History, 
  Trash2,
  FileText,
  Search,
  Database,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";

export default function RAGCopilot() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hello! I am your Research Copilot. Upload your papers or provide a DOI, and I'll help you analyze the methodology, findings, and citations using RAG." }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const [indexedText, setIndexedText] = useState("");

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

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
          text: `Question: ${input}\n\nIndexed Research Content:\n${indexedText || "No document indexed yet."}\n\nInstructions: You are an AI Research Copilot. Answer the question based on the indexed content if available, otherwise use your general scientific knowledge. Maintain an academic tone.` 
        }),
      });

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.result }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error. Please check your API key in Settings." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpload = () => {
    const text = prompt("Paste the research text you want to index for analysis:");
    if (!text) return;

    setIsUploading(true);
    setTimeout(() => {
      setIndexedText(text);
      setIsUploading(false);
      setMessages(prev => [...prev, { role: 'assistant', content: "✅ Document successfully indexed. I can now answer specific questions about this paper's methodology and findings." }]);
    }, 1500);
  };

  return (
    <div className="flex h-[calc(100vh-6rem)] -m-6 overflow-hidden">
      {/* Sidebar */}
      <div className="w-[300px] bg-white border-r border-slate-100 flex flex-col h-full">
        <div className="p-6 border-b border-slate-50">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 premium-gradient rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">RAG Copilot</h1>
          </div>
          <button 
            onClick={handleUpload}
            disabled={isUploading}
            className="w-full py-3 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center gap-2"
          >
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Paperclip className="w-4 h-4" />}
            {isUploading ? "Indexing..." : "Upload Paper"}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
          <p className="px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Recent Analysis</p>
          {[
            "Methodology of Transformer layers",
            "CRISPR-Cas9 Ethics Review",
            "Quantum Decryption Survey"
          ].map((item, i) => (
            <button key={i} className="w-full text-left p-3 rounded-xl hover:bg-slate-50 transition-all text-xs font-medium text-slate-600 flex items-center gap-2 group">
              <MessageSquare className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-600" />
              <span className="truncate">{item}</span>
            </button>
          ))}
        </div>

        <div className="p-4 mt-auto border-t border-slate-50">
          <button className="w-full py-2.5 text-slate-400 hover:text-rose-500 transition-all text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2">
            <Trash2 className="w-4 h-4" />
            Clear Session
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-slate-50/30">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
          <AnimatePresence>
            {messages.map((msg, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] p-4 rounded-2xl shadow-sm ${
                  msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-tr-none' 
                  : 'bg-white text-slate-700 rounded-tl-none border border-slate-100'
                }`}>
                  <p className="text-sm font-medium leading-relaxed">{msg.content}</p>
                </div>
              </motion.div>
            ))}
            {isLoading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-2">
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Input Area */}
        <div className="p-6 bg-white border-t border-slate-100">
          <div className="max-w-4xl mx-auto relative">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about your research, methodology, or specific findings..."
              className="w-full pl-6 pr-24 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <button className="p-2.5 text-slate-400 hover:text-indigo-600 transition-all">
                <Paperclip className="w-5 h-5" />
              </button>
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-center gap-6">
             <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
               <Database className="w-3 h-3" />
               Index: 4 Papers
             </div>
             <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
               <Search className="w-3 h-3" />
               Source: Google Scholar
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
