
import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import ChatMessage from './components/ChatMessage';
import SettingsModal from './components/SettingsModal';
import { ChatSession, Message, ModelType, Attachment } from './types';
import { getGeminiResponse } from './services/geminiService';
import { 
  Plus, 
  Send, 
  Image as ImageIcon, 
  ChevronDown, 
  CircleStop, 
  Sparkles,
  Zap,
  LayoutGrid,
  PanelLeft,
  Paperclip,
  ArrowUp,
  X,
  FileText,
  Mic,
  Maximize2,
  Settings2,
  Globe,
  Palette,
  Camera,
  Layers,
  Cpu,
  Monitor,
  Wind,
  Sun,
  ZapOff,
  Box,
  PenTool,
  Droplets,
  Pin,
  ChevronRight,
  Upload
} from 'lucide-react';

const STYLES = [
  { id: 'none', label: 'Standard', icon: <Sparkles size={14} />, prompt: '' },
  { id: 'anime', label: 'Anime', icon: <Palette size={14} />, prompt: 'in vibrant anime style, high detail, masterpiece, cell shaded' },
  { id: 'photo', label: 'Photo', icon: <Camera size={14} />, prompt: 'photorealistic, high-resolution 8k, highly detailed textures, professional photography' },
  { id: 'cyberpunk', label: 'Cyberpunk', icon: <Zap size={14} />, prompt: 'cyberpunk aesthetic, neon lighting, futuristic cityscape, high tech low life, synthwave' },
  { id: 'watercolor', label: 'Watercolor', icon: <Droplets size={14} />, prompt: 'hand-painted watercolor, soft edges, artistic paper texture, flowing pigments' },
  { id: 'oil', label: 'Oil Painting', icon: <PenTool size={14} />, prompt: 'classical oil painting, heavy brushstrokes, canvas texture, rich pigments, impasto' },
  { id: '3d', label: '3D Render', icon: <Cpu size={14} />, prompt: 'unreal engine 5 render, octane render, 3d isometric, high fidelity, raytraced' },
  { id: 'digital', label: 'Digital Art', icon: <Layers size={14} />, prompt: 'modern digital illustration, clean lines, professional concept art, deviantart style' },
  { id: 'sketch', label: 'Sketch', icon: <Wind size={14} />, prompt: 'detailed pencil drawing, graphite shading, hand-drawn on textured paper, artistic sketch' },
  { id: 'pixel', label: 'Pixel Art', icon: <LayoutGrid size={14} />, prompt: 'detailed pixel art, 16-bit aesthetic, retro video game style, crisp pixels' },
  { id: 'voxel', label: 'Voxel', icon: <Box size={14} />, prompt: '3d voxel art, blocky cubic style, minecraft aesthetic, isometric' },
  { id: 'pop', label: 'Pop Art', icon: <Monitor size={14} />, prompt: 'pop art style, bold colors, ben-day dots, comic book aesthetic, warhol inspired' }
];

const LIGHTING = [
  { id: 'none', label: 'Natural', prompt: '' },
  { id: 'golden', label: 'Golden Hour', prompt: 'warm golden hour lighting, soft sunlight, long shadows' },
  { id: 'studio', label: 'Studio', prompt: 'professional studio lighting, clean softbox illumination, high key' },
  { id: 'neon', label: 'Neon Noir', prompt: 'moody neon noir lighting, blue and pink highlights, dramatic shadows' },
  { id: 'biolum', label: 'Bioluminescent', prompt: 'bioluminescent glow, glowing particles, magical ethereal light' },
  { id: 'volumetric', label: 'Volumetric', prompt: 'volumetric fog, light shafts, cinematic atmosphere, god rays' }
];

const App: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showModelMenu, setShowModelMenu] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isPinsOpen, setIsPinsOpen] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // App Global Settings
  const [appSettings, setAppSettings] = useState({
    modelMode: 'speed' as 'speed' | 'reasoning',
    grounding: true,
    customInstructions: '',
    voice: 'Zephyr',
    theme: 'dark'
  });

  // Advanced Image Generation States
  const [isImageStudioOpen, setIsImageStudioOpen] = useState(false);
  const [imagePrompt, setImagePrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "16:9" | "9:16">("1:1");
  const [isProImage, setIsProImage] = useState(false);
  const [imageSearchGrounding, setImageSearchGrounding] = useState(false);
  const [selectedStyleId, setSelectedStyleId] = useState('none');
  const [selectedLightingId, setSelectedLightingId] = useState('none');
  const [referenceImage, setReferenceImage] = useState<Attachment | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const referenceImageInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const saved = localStorage.getItem('nexus_sessions');
    if (saved) {
      const parsed = JSON.parse(saved);
      setSessions(parsed);
      if (parsed.length > 0) setActiveSessionId(parsed[0].id);
    } else {
      createNewChat();
    }

    const savedSettings = localStorage.getItem('aispy_settings');
    if (savedSettings) {
      setAppSettings(JSON.parse(savedSettings));
    }
    
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event: any) => {
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            setInput(prev => prev + event.results[i][0].transcript);
          }
        }
        if (inputRef.current) {
          inputRef.current.style.height = 'auto';
          inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 300)}px`;
        }
      };

      recognitionRef.current.onend = () => setIsRecording(false);
      recognitionRef.current.onerror = () => setIsRecording(false);
    }
  }, []);

  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem('nexus_sessions', JSON.stringify(sessions));
    }
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('aispy_settings', JSON.stringify(appSettings));
  }, [appSettings]);

  useEffect(() => {
    scrollToBottom();
  }, [sessions, isTyping]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const createNewChat = () => {
    const id = Date.now().toString();
    const newSession: ChatSession = {
      id,
      title: 'New Chat',
      messages: [],
      createdAt: Date.now()
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(id);
    setInput('');
    setAttachments([]);
    setIsPinsOpen(false);
  };

  const stopGeneration = () => setIsTyping(false);

  const toggleRecording = () => {
    if (!recognitionRef.current) return alert("Speech recognition not supported.");
    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      if (file.type.startsWith('image/')) {
        reader.onload = (event) => {
          setAttachments(prev => [...prev, { name: file.name, type: file.type, data: event.target?.result as string }]);
        };
        reader.readAsDataURL(file);
      } else {
        reader.onload = (event) => {
          setAttachments(prev => [...prev, { name: file.name, type: file.type, data: event.target?.result as string }]);
        };
        reader.readAsText(file);
      }
    });
    e.target.value = '';
  };

  const handleReferenceImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setReferenceImage({ name: file.name, type: file.type, data: event.target?.result as string });
    };
    reader.readAsDataURL(file);
  };

  const removeAttachment = (index: number) => setAttachments(prev => prev.filter((_, i) => i !== index));

  const togglePinMessage = (messageId: string) => {
    setSessions(prev => prev.map(s => {
      if (s.id === activeSessionId) {
        return {
          ...s,
          messages: s.messages.map(m => m.id === messageId ? { ...m, isPinned: !m.isPinned } : m)
        };
      }
      return s;
    }));
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim()) return;

    const styleObj = STYLES.find(s => s.id === selectedStyleId);
    const lightObj = LIGHTING.find(l => l.id === selectedLightingId);
    
    let finalImagePrompt = imagePrompt;
    if (styleObj?.prompt) finalImagePrompt += `, ${styleObj.prompt}`;
    if (lightObj?.prompt) finalImagePrompt += `, ${lightObj.prompt}`;
    if (negativePrompt.trim()) finalImagePrompt += ` --avoid: ${negativePrompt}`;

    if (isProImage) {
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if (!hasKey) {
        await (window as any).aistudio.openSelectKey();
      }
    }

    const currentRefImage = referenceImage;
    setIsImageStudioOpen(false);
    handleSubmit(undefined, finalImagePrompt, true, currentRefImage);
    setImagePrompt('');
    setNegativePrompt('');
    setReferenceImage(null);
  };

  const handleSubmit = async (e?: React.FormEvent, customPrompt?: string, forceImageGen: boolean = false, studioRefImage?: Attachment | null) => {
    e?.preventDefault();
    if (isRecording) recognitionRef.current?.stop();

    const currentInput = customPrompt || input.trim();
    if ((!currentInput && attachments.length === 0) || isTyping) return;

    const currentAttachments = [...attachments];
    if (!customPrompt) {
      setInput('');
      setAttachments([]);
    }
    if (inputRef.current) inputRef.current.style.height = 'auto';
    setIsTyping(true);

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: currentInput,
      timestamp: Date.now(),
      attachments: currentAttachments
    };

    const assistantMsgId = (Date.now() + 1).toString();
    const initialAssistantMsg: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      isThinking: true
    };

    let sessionHistory: Message[] = [];
    setSessions(prev => {
      const session = prev.find(s => s.id === activeSessionId);
      if (session) sessionHistory = [...session.messages];
      
      return prev.map(s => {
        if (s.id === activeSessionId) {
          return {
            ...s,
            title: s.messages.length === 0 ? (currentInput ? currentInput.slice(0, 40) : currentAttachments[0]?.name || 'Chat') : s.title,
            messages: [...s.messages, userMsg, initialAssistantMsg]
          };
        }
        return s;
      });
    });

    try {
      const response = await getGeminiResponse(
        currentInput || "Tell me about these files", 
        sessionHistory, 
        (chunkedText) => {
          if (!forceImageGen) {
            setSessions(prev => {
              const sessionIndex = prev.findIndex(s => s.id === activeSessionId);
              if (sessionIndex === -1) return prev;
              
              const newSessions = [...prev];
              const session = { ...newSessions[sessionIndex] };
              session.messages = session.messages.map(m => 
                m.id === assistantMsgId ? { ...m, content: chunkedText, isThinking: false } : m
              );
              newSessions[sessionIndex] = session;
              return newSessions;
            });
          }
        },
        { 
          useGrounding: (forceImageGen && imageSearchGrounding) || (!forceImageGen && appSettings.grounding),
          useImageGen: forceImageGen,
          location: undefined,
          attachments: currentAttachments,
          modelMode: appSettings.modelMode,
          customInstructions: appSettings.customInstructions,
          referenceImage: studioRefImage || undefined,
          imageConfig: forceImageGen ? {
            aspectRatio: aspectRatio,
            isPro: isProImage,
            imageSize: isProImage ? "1K" : undefined
          } : undefined
        }
      );

      setSessions(prev => prev.map(s => {
        if (s.id === activeSessionId) {
          return {
            ...s,
            messages: s.messages.map(m => 
              m.id === assistantMsgId ? { 
                ...m, 
                content: response.text, 
                groundingLinks: response.groundingLinks,
                generatedImages: response.images,
                isThinking: false 
              } : m
            )
          };
        }
        return s;
      }));
    } catch (error: any) {
      console.error(error);
      if (error.message?.includes("Requested entity was not found")) {
        await (window as any).aistudio.openSelectKey();
      }
      setSessions(prev => prev.map(s => ({
        ...s,
        messages: s.messages.map(m => m.id === assistantMsgId ? { ...m, isThinking: false, content: m.content || "Sorry, I encountered an error." } : m)
      })));
      setIsTyping(false);
    } finally {
      setIsTyping(false);
    }
  };

  const currentSession = sessions.find(s => s.id === activeSessionId);
  const pinnedMessages = currentSession?.messages.filter(m => m.isPinned) || [];

  return (
    <div className="flex h-screen bg-[#0d0d0d] text-[#ececec]">
      <input type="file" ref={fileInputRef} className="hidden" multiple onChange={handleFileUpload} accept="image/*,text/*,.pdf,.doc,.docx" />
      <input type="file" ref={referenceImageInputRef} className="hidden" onChange={handleReferenceImageUpload} accept="image/*" />
      
      <Sidebar 
        isOpen={isSidebarOpen}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={(id) => { setActiveSessionId(id); setIsPinsOpen(false); }}
        onNewChat={createNewChat}
        onDeleteSession={(id) => {
          setSessions(prev => prev.filter(s => s.id !== id));
          if (activeSessionId === id) createNewChat();
        }}
        onClose={() => setIsSidebarOpen(false)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        settings={appSettings}
        updateSettings={setAppSettings}
        onClearHistory={() => {
          setSessions([]);
          localStorage.removeItem('nexus_sessions');
          createNewChat();
          setIsSettingsOpen(false);
        }}
      />

      <main className="flex-1 flex flex-col relative overflow-hidden transition-all duration-300">
        <div className={`fixed top-0 bottom-0 right-0 z-40 bg-[#121212] border-l border-zinc-800 shadow-2xl transition-transform duration-300 w-80 flex flex-col ${isPinsOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
             <div className="flex items-center gap-2">
               <Pin size={16} className="text-indigo-400 fill-indigo-400" />
               <h3 className="font-bold text-sm uppercase tracking-wider">Pinned Notes</h3>
             </div>
             <button onClick={() => setIsPinsOpen(false)} className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-white transition-all"><X size={20}/></button>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
            {pinnedMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-zinc-600 text-center px-6">
                <Pin size={32} className="mb-3 opacity-20" />
                <p className="text-xs font-medium">No pinned messages yet. Hover over a message and click the pin icon to save it here.</p>
              </div>
            ) : (
              pinnedMessages.map(msg => (
                <div key={msg.id} className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-2xl space-y-2 group/pin relative">
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-bold uppercase tracking-widest ${msg.role === 'user' ? 'text-indigo-400' : 'text-emerald-500'}`}>
                      {msg.role === 'user' ? 'Your Request' : 'AI Spy Note'}
                    </span>
                    <button onClick={() => togglePinMessage(msg.id)} className="opacity-0 group-hover/pin:opacity-100 text-zinc-500 hover:text-red-400 transition-all"><X size={12}/></button>
                  </div>
                  <p className="text-xs text-zinc-400 line-clamp-4 leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  <button 
                    onClick={() => {
                      const el = document.getElementById(`msg-${msg.id}`);
                      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      setIsPinsOpen(false);
                    }}
                    className="text-[10px] font-bold text-zinc-500 hover:text-white flex items-center gap-1 transition-all pt-1"
                  >
                    Jump to context <ChevronRight size={10} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="absolute top-0 left-0 right-0 h-14 flex items-center justify-between px-4 z-20 pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto">
            {!isSidebarOpen && (
              <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/50 rounded-xl transition-all">
                <PanelLeft size={20} />
              </button>
            )}
          </div>
          <div className="relative pointer-events-auto flex items-center gap-2">
            <button onClick={() => setShowModelMenu(!showModelMenu)} className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-zinc-800/50 transition-colors group">
              <span className="text-sm font-semibold text-zinc-400 group-hover:text-zinc-100">AI Spy 3.0</span>
              <ChevronDown size={14} className={`text-zinc-600 transition-transform ${showModelMenu ? 'rotate-180' : ''}`} />
            </button>
            {pinnedMessages.length > 0 && (
               <button 
                onClick={() => setIsPinsOpen(!isPinsOpen)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${isPinsOpen ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'}`}
               >
                 <Pin size={10} className={isPinsOpen ? 'fill-white' : ''} />
                 Pins ({pinnedMessages.length})
               </button>
            )}
          </div>
          <div className="flex items-center gap-2 pointer-events-auto">
             <button onClick={() => setIsSettingsOpen(true)} className="p-2 text-zinc-500 hover:text-zinc-200 transition-colors"><Settings2 size={20}/></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pt-20 pb-48">
          {currentSession?.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-2xl shadow-white/5">
                 <Sparkles size={28} className="text-black" />
              </div>
              <h2 className="text-3xl font-semibold text-center tracking-tight">How can AI Spy help you?</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full px-4">
                {[
                  { icon: <Zap size={18} />, text: "Search the latest news in space exploration" },
                  { icon: <ImageIcon size={18} />, text: "Image of a futuristic neon city" },
                  { icon: <Zap size={18} />, text: "Explain deep learning in simple terms" },
                  { icon: <Plus size={18} />, text: "Write a short sci-fi story" }
                ].map((item, i) => (
                  <button key={i} onClick={() => { setInput(item.text); inputRef.current?.focus(); }} className="flex items-center gap-3 p-4 bg-zinc-900/40 border border-zinc-800/60 hover:bg-zinc-800/60 hover:border-zinc-700 rounded-2xl text-left transition-all group active:scale-[0.98]">
                    <div className="text-zinc-500 group-hover:text-emerald-400 transition-colors">{item.icon}</div>
                    <span className="text-[13px] text-zinc-400 group-hover:text-zinc-200 transition-colors">{item.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto w-full">
              {currentSession?.messages.map((msg) => (
                <div key={msg.id} id={`msg-${msg.id}`}>
                  <ChatMessage message={msg} onTogglePin={togglePinMessage} />
                </div>
              ))}
              <div ref={messagesEndRef} className="h-4" />
            </div>
          )}
        </div>

        {isImageStudioOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-300">
            <div className="w-full max-w-2xl bg-[#171717] border border-zinc-800 rounded-[40px] shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col max-h-[90vh]">
              <div className="flex items-center justify-between p-7 border-b border-zinc-800/50">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-2xl">
                    <ImageIcon size={22} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Image Studio</h3>
                    <p className="text-[11px] text-zinc-500 font-medium">Create visual masterpieces with AI Spy</p>
                  </div>
                </div>
                <button onClick={() => setIsImageStudioOpen(false)} className="p-2 text-zinc-500 hover:text-zinc-200 transition-colors">
                  <X size={24} />
                </button>
              </div>
              
              <div className="p-8 space-y-8 overflow-y-auto custom-scrollbar">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div>
                      <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-2.5 block px-1">What to generate</label>
                      <textarea 
                        autoFocus
                        value={imagePrompt}
                        onChange={(e) => setImagePrompt(e.target.value)}
                        placeholder="Describe your masterpiece or modification..."
                        className="w-full bg-zinc-900/60 border border-zinc-800/80 focus:border-indigo-500/50 rounded-[24px] p-5 text-sm text-[#ececec] placeholder-zinc-600 resize-none h-44 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-2.5 block px-1">Reference Image (Editing)</label>
                    {!referenceImage ? (
                      <button 
                        onClick={() => referenceImageInputRef.current?.click()}
                        className="w-full h-44 border-2 border-dashed border-zinc-800 hover:border-indigo-500/50 hover:bg-indigo-500/5 rounded-[24px] flex flex-col items-center justify-center gap-3 group transition-all"
                      >
                        <div className="p-3 rounded-full bg-zinc-900 group-hover:bg-indigo-500/10 text-zinc-500 group-hover:text-indigo-400 transition-all">
                          <Upload size={24} />
                        </div>
                        <span className="text-xs font-bold text-zinc-500 group-hover:text-indigo-400">Upload Base Image</span>
                      </button>
                    ) : (
                      <div className="relative w-full h-44 group/ref">
                        <img src={referenceImage.data} className="w-full h-full object-cover rounded-[24px] border border-zinc-800" alt="Reference" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/ref:opacity-100 flex items-center justify-center rounded-[24px] transition-opacity">
                          <button onClick={() => setReferenceImage(null)} className="p-3 bg-red-500 text-white rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all">
                            <X size={20} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-1 block px-1">Artistic Styles</label>
                  <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                    {STYLES.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => setSelectedStyleId(style.id)}
                        className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all duration-200 ${
                          selectedStyleId === style.id
                            ? 'bg-indigo-500/15 border-indigo-500/50 text-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.15)]'
                            : 'bg-zinc-900/50 border-zinc-800/80 text-zinc-500 hover:border-zinc-700 hover:bg-zinc-900'
                        }`}
                      >
                        <div className={`p-2 rounded-xl transition-colors ${selectedStyleId === style.id ? 'bg-indigo-500/20' : 'bg-zinc-800'}`}>
                          {style.icon}
                        </div>
                        <span className="text-[10px] font-bold tracking-tight text-center">{style.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest block px-1">Lighting & Mood</label>
                    <div className="flex flex-wrap gap-2">
                      {LIGHTING.map((light) => (
                        <button 
                          key={light.id}
                          onClick={() => setSelectedLightingId(light.id)}
                          className={`px-4 py-2 rounded-xl text-[11px] font-bold transition-all border ${
                            selectedLightingId === light.id 
                              ? 'bg-indigo-500 text-white border-indigo-500 shadow-lg shadow-indigo-500/20' 
                              : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700'
                          }`}
                        >
                          {light.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest block px-1">Aspect Ratio</label>
                    <div className="flex gap-2">
                      {([["1:1", "Square"], ["16:9", "Wide"], ["9:16", "Portrait"]] as const).map(([ratio, label]) => (
                        <button 
                          key={ratio}
                          onClick={() => setAspectRatio(ratio as any)}
                          className={`flex-1 py-2.5 rounded-xl text-[11px] font-bold transition-all border ${
                            aspectRatio === ratio 
                              ? 'bg-white text-black border-white shadow-xl' 
                              : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-4">
                  <button 
                    onClick={() => setIsProImage(!isProImage)}
                    className={`flex-1 p-5 rounded-[24px] border flex items-center justify-between transition-all group ${
                      isProImage 
                        ? 'bg-amber-500/10 border-amber-500/30 ring-1 ring-amber-500/20' 
                        : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-2xl ${isProImage ? 'bg-amber-500/20 text-amber-500' : 'bg-zinc-800 text-zinc-600'}`}>
                        <Sparkles size={20} />
                      </div>
                      <div className="text-left">
                        <span className={`text-sm font-bold block ${isProImage ? 'text-amber-500' : 'text-zinc-400'}`}>Ultra Quality Mode</span>
                        <span className="text-[10px] text-zinc-500 font-medium tracking-tight">2x resolution & advanced reasoning</span>
                      </div>
                    </div>
                    <div className={`w-10 h-5 rounded-full relative transition-colors ${isProImage ? 'bg-amber-500' : 'bg-zinc-800'}`}>
                      <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${isProImage ? 'left-6' : 'left-1'}`} />
                    </div>
                  </button>

                  {isProImage && (
                    <button 
                      onClick={() => setImageSearchGrounding(!imageSearchGrounding)}
                      className={`flex-1 p-5 rounded-[24px] border flex items-center justify-between transition-all ${
                        imageSearchGrounding 
                          ? 'bg-indigo-500/10 border-indigo-500/30 ring-1 ring-indigo-500/20' 
                          : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-2xl ${imageSearchGrounding ? 'bg-indigo-500/20 text-indigo-400' : 'bg-zinc-800 text-zinc-600'}`}>
                          <Globe size={20} />
                        </div>
                        <div className="text-left">
                          <span className={`text-sm font-bold block ${imageSearchGrounding ? 'text-indigo-400' : 'text-zinc-400'}`}>Visual Grounding</span>
                          <span className="text-[10px] text-zinc-500 font-medium tracking-tight">Use web search for accurate details</span>
                        </div>
                      </div>
                      <div className={`w-10 h-5 rounded-full relative transition-colors ${imageSearchGrounding ? 'bg-indigo-500' : 'bg-zinc-800'}`}>
                        <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${imageSearchGrounding ? 'left-6' : 'left-1'}`} />
                      </div>
                    </button>
                  )}
                </div>
              </div>

              <div className="p-8 bg-zinc-900/40 flex justify-end gap-4 border-t border-zinc-800/50 backdrop-blur-xl">
                <button 
                  onClick={() => setIsImageStudioOpen(false)} 
                  className="px-6 py-3 rounded-full text-sm font-bold text-zinc-500 hover:text-zinc-200 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleGenerateImage}
                  disabled={!imagePrompt.trim()}
                  className="px-10 py-3 bg-white text-black rounded-full text-sm font-black hover:scale-[1.03] active:scale-[0.98] disabled:opacity-30 disabled:scale-100 transition-all flex items-center gap-2.5 shadow-[0_10px_30px_rgba(255,255,255,0.1)] group"
                >
                  <Sparkles size={18} className="group-hover:animate-pulse" />
                  {referenceImage ? 'Apply Modification' : 'Create Masterpiece'}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 bg-gradient-to-t from-[#0d0d0d] via-[#0d0d0d]/90 to-transparent">
          <div className="max-w-3xl mx-auto relative group">
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3 animate-in fade-in slide-in-from-bottom-2">
                {attachments.map((file, idx) => (
                  <div key={idx} className="relative group/file bg-zinc-900 border border-zinc-800 rounded-xl p-2 flex items-center gap-3 min-w-[120px] max-w-[200px]">
                    {file.type.startsWith('image/') ? (
                      <img src={file.data} className="w-8 h-8 rounded object-cover" />
                    ) : (
                      <div className="w-8 h-8 bg-zinc-800 rounded flex items-center justify-center text-zinc-400"><FileText size={16} /></div>
                    )}
                    <span className="text-[11px] truncate text-zinc-300 pr-4">{file.name}</span>
                    <button onClick={() => removeAttachment(idx)} className="absolute -top-1.5 -right-1.5 bg-zinc-700 text-zinc-100 rounded-full p-0.5 hover:bg-zinc-600 transition-colors"><X size={12} /></button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit} className="relative bg-[#1a1a1a] border border-zinc-800/60 focus-within:border-zinc-700/80 rounded-[32px] shadow-2xl transition-all p-1">
              <div className="flex flex-col">
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    e.target.style.height = 'auto';
                    e.target.style.height = `${Math.min(e.target.scrollHeight, 300)}px`;
                  }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
                  placeholder="Ask AI Spy anything or create art..."
                  className="w-full bg-transparent border-none focus:ring-0 text-[#ececec] placeholder-zinc-500 py-4 px-6 md:px-7 resize-none text-[15px] leading-relaxed max-h-[300px]"
                />
                <div className="flex items-center justify-between px-3 pb-2 pt-1">
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="p-2 text-zinc-500 hover:text-zinc-300 rounded-full transition-colors" title="Attach docs or images"><Paperclip size={18} /></button>
                    <button type="button" onClick={() => setIsImageStudioOpen(true)} className="p-2 text-zinc-500 hover:text-indigo-400 hover:bg-zinc-800 rounded-full transition-colors" title="Image Studio"><ImageIcon size={18} /></button>
                    <button type="button" onClick={toggleRecording} className={`p-2 rounded-full transition-all ${isRecording ? 'text-red-500 bg-red-500/10 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'}`} title="Dictate"><Mic size={18} /></button>
                  </div>
                  <div className="flex items-center gap-2">
                    {isTyping ? (
                      <button type="button" onClick={stopGeneration} className="w-8 h-8 flex items-center justify-center bg-white text-black rounded-full hover:scale-105 transition-all"><CircleStop size={18} /></button>
                    ) : (
                      <button type="submit" disabled={!input.trim() && attachments.length === 0} className={`w-8 h-8 flex items-center justify-center rounded-full transition-all ${input.trim() || attachments.length > 0 ? 'bg-white text-black hover:scale-105 shadow-xl shadow-white/5' : 'bg-[#2f2f2f] text-[#555] cursor-not-allowed'}`}><ArrowUp size={18} strokeWidth={3} /></button>
                    )}
                  </div>
                </div>
              </div>
            </form>
            <p className="mt-3 text-center text-[10px] text-zinc-600 font-medium tracking-tight">AI Spy Search 3.0 powered by Gemini. Privacy protected.</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
