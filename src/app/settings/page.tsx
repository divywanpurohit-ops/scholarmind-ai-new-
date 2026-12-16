"use client";

import { motion } from "framer-motion";
import { 
  Settings, 
  User, 
  Shield, 
  Cpu, 
  Globe, 
  Bell, 
  CreditCard,
  Key,
  Database,
  Cloud,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Save,
  Trash2,
  Video,
  Search,
  Zap,
  Download,
  Upload
} from "lucide-react";
import { useState, useEffect } from "react";

const sidebarItems = [
  { id: "ai", label: "AI Connections", icon: Cpu },
  { id: "keys", label: "API Keys Management", icon: Key },
  { id: "profile", label: "Research Profile", icon: User },
  { id: "general", label: "General", icon: Settings },
  { id: "security", label: "Security & Keys", icon: Shield },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("keys");
  const [keys, setKeys] = useState({
    gemini: "",
    video: "",
    search: "",
    writing: "",
    openai: "",
    claude: "",
    deepseek: "",
    customEndpoint: ""
  });
  const [profile, setProfile] = useState({
    name: "Dr. Kailash Chandra",
    institution: "IIT Delhi",
    field: "Quantum Mechanics",
    orcid: "0000-0002-1825-0097"
  });
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    // Load from local storage
    const savedKeys = localStorage.getItem("scholarmind_api_keys");
    if (savedKeys) {
      setKeys(JSON.parse(savedKeys));
    }
    const savedProfile = localStorage.getItem("scholarmind_profile");
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }
  }, []);

  const handleSaveKeys = () => {
    localStorage.setItem("scholarmind_api_keys", JSON.stringify(keys));
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleUpdateProfile = () => {
    localStorage.setItem("scholarmind_profile", JSON.stringify(profile));
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const clearKeys = () => {
    if (confirm("Are you sure you want to remove all API keys? This will affect all research tools in the platform.")) {
      const empty = { 
        gemini: "", 
        video: "", 
        search: "", 
        writing: "",
        openai: "",
        claude: "",
        deepseek: "",
        customEndpoint: ""
      };
      setKeys(empty);
      localStorage.removeItem("scholarmind_api_keys");
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 p-6">
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 premium-gradient rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Settings className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Settings</h1>
            <p className="text-sm text-slate-500 font-medium">Manage your academic OS environment and tool APIs.</p>
          </div>
        </div>
        
        {isSaved && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-full border border-emerald-100 font-bold text-xs"
          >
            <CheckCircle2 className="w-4 h-4" />
            Config Saved Successfully
          </motion.div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Settings Sidebar */}
        <div className="lg:w-64 flex-shrink-0 space-y-2">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === item.id 
                  ? "bg-white text-indigo-600 shadow-sm border border-slate-200" 
                  : "text-slate-500 hover:bg-slate-100"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1">
          <motion.div
            key={activeTab}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="glass-panel p-10 space-y-10"
          >
            {activeTab === "keys" && (
              <>
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <h2 className="text-xl font-bold text-slate-900">API Key Management</h2>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed">
                      Connect your own API providers to power ScholarMind's research tools.
                    </p>
                  </div>
                  <button 
                    onClick={clearKeys}
                    className="p-3 text-slate-400 hover:text-rose-500 transition-all bg-slate-50 rounded-xl border border-slate-100"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-8">
                  {/* Gemini Key */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-indigo-500" />
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Google Gemini Pro / Flash</span>
                      </div>
                      <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-[10px] font-bold text-indigo-600 uppercase hover:underline flex items-center gap-1">
                        Get Key <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <input 
                      type="password" 
                      placeholder="Enter Gemini API Key..."
                      value={keys.gemini}
                      onChange={(e) => setKeys({...keys, gemini: e.target.value})}
                      className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-mono focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all shadow-inner"
                    />
                    
                    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                      <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest">How to generate your key:</p>
                      <ol className="text-[10px] text-slate-500 font-medium space-y-2 list-decimal ml-4">
                        <li>Visit the <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-indigo-600 hover:underline">Google AI Studio</a>.</li>
                        <li>Click on <strong>"Create API key"</strong> button.</li>
                        <li>Copy the generated key and paste it into the field above.</li>
                        <li>Click <strong>"Save Configuration"</strong> below to activate AI features.</li>
                      </ol>
                    </div>
                  </div>

                  {/* Academic Search Key */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Search className="w-4 h-4 text-emerald-500" />
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Cross-Publisher Search API</span>
                    </div>
                    <input 
                      type="password" 
                      placeholder="Enter Search Provider Key..."
                      value={keys.search}
                      onChange={(e) => setKeys({...keys, search: e.target.value})}
                      className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-mono focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all shadow-inner"
                    />
                  </div>

                  {/* OpenAI Key */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-4 h-4 text-emerald-500" />
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">OpenAI (GPT-4o / o3-mini)</span>
                      </div>
                      <a href="https://platform.openai.com/api-keys" target="_blank" className="text-[10px] font-bold text-emerald-600 uppercase hover:underline flex items-center gap-1">
                        Get Key <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <input 
                      type="password" 
                      placeholder="sk-proj-..."
                      value={(keys as any).openai || ""}
                      onChange={(e) => setKeys({...keys, openai: e.target.value} as any)}
                      className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-mono focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all shadow-inner"
                    />
                  </div>

                  {/* Anthropic Claude Key */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-orange-500" />
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Anthropic Claude (3.5 Sonnet)</span>
                      </div>
                      <a href="https://console.anthropic.com/" target="_blank" className="text-[10px] font-bold text-orange-600 uppercase hover:underline flex items-center gap-1">
                        Get Key <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <input 
                      type="password" 
                      placeholder="sk-ant-..."
                      value={(keys as any).claude || ""}
                      onChange={(e) => setKeys({...keys, claude: e.target.value} as any)}
                      className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-mono focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all shadow-inner"
                    />
                  </div>

                  {/* DeepSeek Key */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Globe className="w-4 h-4 text-cyan-500" />
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">DeepSeek (V3 / R1)</span>
                      </div>
                      <a href="https://platform.deepseek.com/" target="_blank" className="text-[10px] font-bold text-cyan-600 uppercase hover:underline flex items-center gap-1">
                        Get Key <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <input 
                      type="password" 
                      placeholder="sk-..."
                      value={(keys as any).deepseek || ""}
                      onChange={(e) => setKeys({...keys, deepseek: e.target.value} as any)}
                      className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-mono focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all shadow-inner"
                    />
                  </div>

                  {/* Custom Endpoint / Ollama */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Database className="w-4 h-4 text-purple-500" />
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Custom OpenAI-Compatible / Local Ollama URL</span>
                    </div>
                    <input 
                      type="text" 
                      placeholder="e.g. http://localhost:11434/v1/chat/completions or https://openrouter.ai/api/v1/chat/completions"
                      value={(keys as any).customEndpoint || ""}
                      onChange={(e) => setKeys({...keys, customEndpoint: e.target.value} as any)}
                      className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-mono focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all shadow-inner"
                    />
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase">
                    <Shield className="w-3 h-3 text-emerald-500" />
                    Keys are stored locally only
                  </div>
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button 
                      onClick={async () => {
                        if (!keys.gemini) return alert("Please enter a key first.");
                        try {
                          const res = await fetch("/api/writer", {
                            method: "POST",
                            headers: { "Content-Type": "application/json", "x-api-key": keys.gemini },
                            body: JSON.stringify({ text: "Hello", tool: "draft" })
                          });
                          const data = await res.json();
                          if (data.error) throw new Error(data.error);
                          alert("Connection Successful! Your API key is valid.");
                        } catch (e: any) {
                          alert(`Connection Failed: ${e.message}`);
                        }
                      }}
                      className="flex-1 sm:flex-none px-6 py-4 bg-slate-100 text-slate-700 font-bold rounded-2xl hover:bg-slate-200 transition-all text-xs uppercase tracking-widest"
                    >
                      Test Connection
                    </button>
                    <button 
                      onClick={handleSaveKeys}
                      className="flex-1 sm:flex-none flex items-center gap-2 px-8 py-4 premium-gradient text-white font-bold rounded-2xl shadow-xl shadow-indigo-500/20 hover:scale-105 transition-all text-xs uppercase tracking-widest"
                    >
                      <Save className="w-4 h-4" />
                      Save Configuration
                    </button>
                  </div>
                </div>
              </>
            )}

            {activeTab === "profile" && (
              <div className="space-y-8">
                 <div className="flex items-center gap-6">
                    <div className="w-24 h-24 bg-indigo-50 rounded-[2.5rem] flex items-center justify-center border-2 border-dashed border-indigo-200 text-indigo-600">
                       <User className="w-10 h-10" />
                    </div>
                    <div>
                       <h3 className="text-xl font-bold text-slate-900">Research Profile</h3>
                       <p className="text-sm text-slate-500 font-medium">Your academic identity across the network.</p>
                       <button className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mt-2 hover:underline">Change Photo</button>
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Full Name</label>
                       <input type="text" value={profile.name} onChange={(e) => setProfile({...profile, name: e.target.value})} className="w-full h-12 px-4 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Institution</label>
                       <input type="text" value={profile.institution} onChange={(e) => setProfile({...profile, institution: e.target.value})} className="w-full h-12 px-4 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Field of Study</label>
                       <input type="text" value={profile.field} onChange={(e) => setProfile({...profile, field: e.target.value})} className="w-full h-12 px-4 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Researcher ID (ORCID)</label>
                       <input type="text" value={profile.orcid} onChange={(e) => setProfile({...profile, orcid: e.target.value})} className="w-full h-12 px-4 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold" />
                    </div>
                 </div>
                 <button onClick={handleUpdateProfile} className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-slate-800 transition-all">Update Profile</button>
              </div>
            )}

            {activeTab === "general" && (
              <div className="space-y-8">
                 <h2 className="text-xl font-bold text-slate-900">General Settings</h2>
                 <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                       <div className="flex items-center gap-4">
                          <Globe className="w-5 h-5 text-indigo-600" />
                          <span className="text-sm font-bold text-slate-700">Display Language</span>
                       </div>
                       <select className="bg-white border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-600">
                          <option>English (US)</option>
                          <option>Hindi</option>
                          <option>German</option>
                       </select>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                       <div className="flex items-center gap-4">
                          <Bell className="w-5 h-5 text-indigo-600" />
                          <span className="text-sm font-bold text-slate-700">Notification Alerts</span>
                       </div>
                       <div className="w-12 h-6 bg-indigo-600 rounded-full relative">
                          <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                       </div>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                       <div className="flex items-center gap-4">
                          <Cloud className="w-5 h-5 text-indigo-600" />
                          <span className="text-sm font-bold text-slate-700">Auto-Cloud Sync</span>
                       </div>
                       <div className="w-12 h-6 bg-slate-200 rounded-full relative">
                          <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                       </div>
                    </div>

                    {/* Local Data Backup (Export / Import JSON) */}
                    <div className="p-5 bg-indigo-50/60 border border-indigo-100 rounded-2xl space-y-4">
                       <div className="flex items-center gap-3">
                          <Database className="w-5 h-5 text-indigo-600" />
                          <div>
                             <h3 className="text-sm font-bold text-slate-800">Local Data Backup (JSON)</h3>
                             <p className="text-xs text-slate-500">Export or restore your saved papers, notes, and settings.</p>
                          </div>
                       </div>
                       <div className="flex flex-wrap gap-3">
                          <button
                             type="button"
                             onClick={() => {
                               const backup: Record<string, string | null> = {};
                               for (let i = 0; i < localStorage.length; i++) {
                                 const key = localStorage.key(i);
                                 if (key) backup[key] = localStorage.getItem(key);
                               }
                               const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
                               const url = URL.createObjectURL(blob);
                               const a = document.createElement("a");
                               a.href = url;
                               a.download = `scholarmind-backup-${new Date().toISOString().slice(0, 10)}.json`;
                               a.click();
                               URL.revokeObjectURL(url);
                             }}
                             className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all shadow-sm"
                          >
                             <Download className="w-4 h-4" />
                             Backup / Export Data
                          </button>
                          <label className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all cursor-pointer shadow-sm">
                             <Upload className="w-4 h-4 text-indigo-600" />
                             Restore / Import JSON
                             <input
                                type="file"
                                accept=".json"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  const reader = new FileReader();
                                  reader.onload = (ev) => {
                                    try {
                                      const parsed = JSON.parse(ev.target?.result as string);
                                      Object.entries(parsed).forEach(([k, v]) => {
                                        if (typeof v === "string") localStorage.setItem(k, v);
                                      });
                                      alert("Data restored successfully! Reloading...");
                                      window.location.reload();
                                    } catch {
                                      alert("Invalid backup JSON file.");
                                    }
                                  };
                                  reader.readAsText(file);
                                }}
                             />
                          </label>
                       </div>
                    </div>
                 </div>
              </div>
            )}

            {activeTab !== "keys" && activeTab !== "profile" && activeTab !== "general" && (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-10 h-10 text-slate-200" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Module Under Update</h3>
                  <p className="text-sm text-slate-500 max-w-xs">The {activeTab} section is being refined for academic use.</p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
