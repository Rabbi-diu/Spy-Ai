
import React, { useState } from 'react';
import { 
  X, 
  Settings, 
  User, 
  Volume2, 
  Database, 
  Zap, 
  BrainCircuit, 
  Globe, 
  Trash2, 
  Download,
  ShieldCheck,
  MessageSquareQuote
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: any;
  updateSettings: (newSettings: any) => void;
  onClearHistory: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, 
  onClose, 
  settings, 
  updateSettings,
  onClearHistory
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'personalization' | 'speech' | 'data'>('general');

  if (!isOpen) return null;

  const tabs = [
    { id: 'general', label: 'General', icon: <Settings size={16} /> },
    { id: 'personalization', label: 'Personalization', icon: <User size={16} /> },
    { id: 'speech', label: 'Speech', icon: <Volume2 size={16} /> },
    { id: 'data', label: 'Data controls', icon: <Database size={16} /> },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-[#171717] border border-zinc-800 rounded-[32px] shadow-2xl flex overflow-hidden h-[550px]">
        {/* Sidebar */}
        <div className="w-56 bg-zinc-900/50 border-r border-zinc-800 p-4 flex flex-col gap-1">
          <div className="px-3 py-4 mb-2">
            <h2 className="text-lg font-bold flex items-center gap-2">
               Settings
            </h2>
          </div>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab.id 
                  ? 'bg-zinc-800 text-white shadow-sm' 
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col">
          <div className="flex items-center justify-end p-4">
            <button onClick={onClose} className="p-2 text-zinc-500 hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-8 pt-0 space-y-8">
            {activeTab === 'general' && (
              <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                <section className="space-y-4">
                  <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Model Intelligence</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => updateSettings({ ...settings, modelMode: 'speed' })}
                      className={`p-4 rounded-2xl border flex flex-col gap-2 transition-all text-left ${
                        settings.modelMode === 'speed' ? 'bg-indigo-500/10 border-indigo-500/50 ring-1 ring-indigo-500/20' : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      <Zap size={18} className={settings.modelMode === 'speed' ? 'text-indigo-400' : 'text-zinc-500'} />
                      <div>
                        <span className="text-sm font-bold block">Speed Mode</span>
                        <span className="text-[10px] text-zinc-500 font-medium leading-tight">Fastest responses using Gemini Flash.</span>
                      </div>
                    </button>
                    <button 
                      onClick={() => updateSettings({ ...settings, modelMode: 'reasoning' })}
                      className={`p-4 rounded-2xl border flex flex-col gap-2 transition-all text-left ${
                        settings.modelMode === 'reasoning' ? 'bg-emerald-500/10 border-emerald-500/50 ring-1 ring-emerald-500/20' : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      <BrainCircuit size={18} className={settings.modelMode === 'reasoning' ? 'text-emerald-400' : 'text-zinc-500'} />
                      <div>
                        <span className="text-sm font-bold block">Deep Reasoning</span>
                        <span className="text-[10px] text-zinc-500 font-medium leading-tight">Slower but smarter for complex coding & math.</span>
                      </div>
                    </button>
                  </div>
                </section>

                <section className="space-y-4 pt-2">
                  <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Global Grounding</h3>
                  <div className="flex items-center justify-between p-4 bg-zinc-900/40 border border-zinc-800 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <Globe size={18} className="text-zinc-400" />
                      <div>
                        <span className="text-sm font-bold block">Web Search Grounding</span>
                        <span className="text-[10px] text-zinc-500 font-medium">Verify facts with real-time Google Search.</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => updateSettings({ ...settings, grounding: !settings.grounding })}
                      className={`w-11 h-6 rounded-full relative transition-colors ${settings.grounding ? 'bg-indigo-500' : 'bg-zinc-800'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${settings.grounding ? 'left-6' : 'left-1'}`} />
                    </button>
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'personalization' && (
              <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                <section className="space-y-4">
                   <div className="flex items-center gap-2 mb-1">
                     <MessageSquareQuote size={18} className="text-indigo-400" />
                     <h3 className="text-sm font-bold">Custom Instructions</h3>
                   </div>
                   <p className="text-[11px] text-zinc-500 font-medium leading-relaxed">
                     What would you like AI Spy to know about you to provide better responses?
                   </p>
                   <textarea 
                    value={settings.customInstructions}
                    onChange={(e) => updateSettings({ ...settings, customInstructions: e.target.value })}
                    placeholder="Example: 'I'm a software engineer, keep explanations technical.' or 'Always provide a summary at the end.'"
                    className="w-full h-40 bg-zinc-900/40 border border-zinc-800 focus:border-indigo-500/50 rounded-2xl p-4 text-sm outline-none resize-none transition-all placeholder:text-zinc-600"
                   />
                </section>
              </div>
            )}

            {activeTab === 'speech' && (
              <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                <section className="space-y-4">
                  <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Voice Selection</h3>
                  <div className="space-y-2">
                    {['Zephyr', 'Puck', 'Charon', 'Kore', 'Fenrir'].map((voice) => (
                      <button 
                        key={voice}
                        onClick={() => updateSettings({ ...settings, voice })}
                        className={`w-full flex items-center justify-between p-3 rounded-xl border text-sm transition-all ${
                          settings.voice === voice ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-transparent border-transparent text-zinc-500 hover:bg-zinc-900/50'
                        }`}
                      >
                        <span className="font-medium">{voice}</span>
                        {settings.voice === voice && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />}
                      </button>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'data' && (
              <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                <section className="space-y-4">
                  <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Storage & Privacy</h3>
                  
                  <div className="flex flex-col gap-2">
                    <button 
                      onClick={() => {
                        const blob = new Blob([JSON.stringify(settings.history, null, 2)], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'aispy-export.json';
                        a.click();
                      }}
                      className="flex items-center justify-between p-4 bg-zinc-900/40 border border-zinc-800 rounded-2xl hover:bg-zinc-800/60 transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        <Download size={18} className="text-zinc-500 group-hover:text-zinc-300" />
                        <span className="text-sm font-bold">Export Chat History</span>
                      </div>
                    </button>

                    <button 
                      onClick={() => {
                        if (confirm('Are you sure you want to delete all chat history? This cannot be undone.')) {
                          onClearHistory();
                        }
                      }}
                      className="flex items-center justify-between p-4 bg-red-500/5 border border-red-500/20 rounded-2xl hover:bg-red-500/10 transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        <Trash2 size={18} className="text-red-400 group-hover:text-red-300" />
                        <span className="text-sm font-bold text-red-400">Clear All Chats</span>
                      </div>
                    </button>
                  </div>
                </section>

                <div className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-2xl">
                   <div className="flex items-center gap-2 mb-1 text-zinc-400">
                     <ShieldCheck size={14} />
                     <span className="text-[10px] font-bold uppercase tracking-wider">Security Note</span>
                   </div>
                   <p className="text-[10px] text-zinc-500 leading-relaxed">
                     Your chat history and settings are stored locally on your device. We do not store your data on our servers. Clearing browser data will delete all AI Spy information.
                   </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
