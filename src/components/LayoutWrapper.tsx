"use client";

import { useState, useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import TopSearch from "@/components/TopSearch";
import AICopilot from "@/components/AICopilot";
import BottomDock from "@/components/BottomDock";
import SplashScreen from "@/components/SplashScreen";
import { Mic, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const [showSplash, setShowSplash] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  const handleVoiceCommand = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceFeedback("Voice recognition is not supported in this browser. Please use Chrome or Edge.");
      setTimeout(() => setVoiceFeedback(null), 4000);
      return;
    }

    if (isListening) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    setVoiceFeedback("Listening... Speak a command or dictate text.");

    recognition.onresult = (event: any) => {
      const spoken = event.results[0][0].transcript;
      const lower = spoken.toLowerCase();

      if (lower.includes("data lab") || lower.includes("data analysis")) {
        router.push("/data-lab");
        setVoiceFeedback(`Opening Data Lab ("${spoken}")`);
      } else if (lower.includes("visualizer") || lower.includes("3d")) {
        router.push("/visualizer");
        setVoiceFeedback(`Opening 3D Visualizer ("${spoken}")`);
      } else if (lower.includes("writer")) {
        router.push("/writer");
        setVoiceFeedback(`Opening AI Writer ("${spoken}")`);
      } else if (lower.includes("translator")) {
        router.push("/translator");
        setVoiceFeedback(`Opening Translator ("${spoken}")`);
      } else if (lower.includes("settings")) {
        router.push("/settings");
        setVoiceFeedback(`Opening Settings ("${spoken}")`);
      } else {
        const activeEl = document.activeElement as HTMLInputElement | HTMLTextAreaElement | null;
        if (activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA")) {
          const nativeSetter = Object.getOwnPropertyDescriptor(
            activeEl.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
            "value"
          )?.set;
          const nextVal = activeEl.value ? `${activeEl.value} ${spoken}` : spoken;
          nativeSetter?.call(activeEl, nextVal);
          activeEl.dispatchEvent(new Event("input", { bubbles: true }));
          setVoiceFeedback(`Typed: "${spoken}"`);
        } else {
          navigator.clipboard?.writeText(spoken).catch(() => {});
          setVoiceFeedback(`Copied to clipboard: "${spoken}"`);
        }
      }
      setIsListening(false);
      setTimeout(() => setVoiceFeedback(null), 4000);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setVoiceFeedback("Could not hear clearly. Please try again.");
      setTimeout(() => setVoiceFeedback(null), 3000);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  // Close drawers on route change
  useEffect(() => {
    setIsSidebarOpen(false);
    setIsCopilotOpen(false);
  }, [pathname]);

  const isAuthPage = pathname === "/login" || pathname === "/register";

  if (isAuthPage) {
    return <>{children}</>;
  }

  return (
    <>
      <AnimatePresence mode="wait">
        {showSplash ? (
          <SplashScreen key="splash" onFinish={() => setShowSplash(false)} />
        ) : (
          <motion.div 
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            className="flex h-screen bg-slate-50 overflow-hidden relative"
          >
            {/* Mobile Nav Overlay */}
            <AnimatePresence>
              {(isSidebarOpen || isCopilotOpen) && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => { setIsSidebarOpen(false); setIsCopilotOpen(false); }}
                  className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60] lg:hidden"
                />
              )}
            </AnimatePresence>

            {/* Column 1: Sidebar (Drawer on Mobile) */}
            <div className={cn(
              "fixed inset-y-0 left-0 z-[70] transform transition-transform duration-300 lg:relative lg:translate-x-0 lg:z-0 flex flex-col h-full",
              isSidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}>
              <Sidebar onClose={() => setIsSidebarOpen(false)} />
              <div className="p-4 bg-slate-900 border-t border-white/5">
                <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest text-center">
                  © 2026 ScholarMind AI<br/>All Rights Reserved to Kailash Chandra
                </p>
              </div>
            </div>

            {/* Column 2: Main Content */}
            <div className="flex-1 flex flex-col min-w-0 relative h-full">
              {/* Mobile Top Bar */}
              <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 z-50">
                <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-600">
                  <div className="w-6 h-5 flex flex-col justify-between">
                    <span className="w-6 h-0.5 bg-current rounded-full" />
                    <span className="w-4 h-0.5 bg-current rounded-full" />
                    <span className="w-6 h-0.5 bg-current rounded-full" />
                  </div>
                </button>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 premium-gradient rounded-lg flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-bold text-slate-900">ScholarMind</span>
                </div>
                <button onClick={() => setIsCopilotOpen(true)} className="p-2 text-indigo-600 bg-indigo-50 rounded-xl">
                  <Mic className="w-5 h-5" />
                </button>
              </div>

              <TopSearch />
              <main className="flex-1 overflow-y-auto custom-scrollbar p-4 lg:p-8 pb-32">
                {children}
              </main>
              
              {/* Voice Feedback Toast */}
              <AnimatePresence>
                {voiceFeedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="fixed bottom-52 right-8 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-xl border border-white/10 max-w-xs"
                  >
                    {voiceFeedback}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Floating Voice Command Button */}
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleVoiceCommand}
                title="Voice Command & Dictation"
                className={cn(
                  "absolute bottom-32 right-8 w-16 h-16 rounded-full flex items-center justify-center shadow-2xl z-50 group hidden lg:flex transition-all",
                  isListening ? "bg-rose-600 shadow-rose-500/40" : "premium-gradient shadow-indigo-500/40"
                )}
              >
                <div className={cn(
                  "absolute inset-0 rounded-full animate-ping transition-all",
                  isListening ? "bg-rose-400/40" : "bg-indigo-400/20 group-hover:bg-indigo-400/40"
                )} />
                <Mic className="w-8 h-8 text-white relative z-10" />
              </motion.button>

              <BottomDock />
            </div>

            {/* Column 3: AI Copilot (Drawer on Mobile) */}
            <div className={cn(
              "fixed inset-y-0 right-0 z-[70] transform transition-transform duration-300 lg:relative lg:translate-x-0 lg:z-0",
              isCopilotOpen ? "translate-x-0" : "translate-x-full"
            )}>
              <AICopilot onClose={() => setIsCopilotOpen(false)} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

