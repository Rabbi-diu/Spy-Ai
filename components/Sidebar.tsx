
import React from 'react';
import { Plus, MessageSquare, Trash2, Settings, PanelLeft, Sparkles } from 'lucide-react';
import { ChatSession } from '../types';

interface SidebarProps {
  isOpen: boolean;
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
  onClose: () => void;
  onOpenSettings: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen,
  sessions, 
  activeSessionId, 
  onSelectSession, 
  onNewChat,
  onDeleteSession,
  onClose,
  onOpenSettings
}) => {
  return (
    <div className={`fixed md:relative z-40 bg-[#000000] border-r border-zinc-900/50 flex flex-col h-screen overflow-hidden group/sidebar transition-all duration-300 ease-in-out ${
      isOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full md:w-0'
    }`}>
      <div className="w-64 flex flex-col h-full">
        {/* Sidebar Header */}
        <div className="p-3 flex items-center justify-between">
          <button 
            onClick={onClose}
            className="p-2 text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900 rounded-lg transition-all"
            title="Close Sidebar"
          >
            <PanelLeft size={18} />
          </button>
          <button 
            onClick={onNewChat}
            className="flex items-center gap-2 p-2 text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900 rounded-lg transition-all"
            title="New Chat"
          >
            <Plus size={18} />
          </button>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-2 space-y-0.5 mt-2">
          <div className="px-3 py-2 text-[10px] font-bold text-zinc-600 uppercase tracking-[0.15em] mb-2 flex items-center justify-between">
            <span>Recent</span>
          </div>
          {sessions.map((session) => (
            <div 
              key={session.id}
              className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all ${
                activeSessionId === session.id 
                  ? 'bg-zinc-900 text-zinc-100' 
                  : 'text-zinc-500 hover:bg-zinc-900/60 hover:text-zinc-300'
              }`}
              onClick={() => onSelectSession(session.id)}
            >
              <MessageSquare size={14} className="flex-shrink-0" />
              <span className="truncate text-[13px] flex-1 font-medium">{session.title}</span>
              <button 
                onClick={(e) => { e.stopPropagation(); onDeleteSession(session.id); }}
                className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-opacity"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
          {sessions.length === 0 && (
            <div className="px-3 py-4 text-center">
              <p className="text-[10px] text-zinc-700 italic">No recent chats</p>
            </div>
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-zinc-900/50 space-y-1 bg-[#000]">
          <button className="w-full flex items-center gap-3 px-3 py-2.5 text-[13px] text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 rounded-xl transition-all group">
             <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/10">
               <Sparkles size={14} className="text-white" />
             </div>
             <div className="flex flex-col items-start leading-none">
               <span className="font-bold">Upgrade</span>
               <span className="text-[10px] text-zinc-500 mt-1">Get AI Spy Pro</span>
             </div>
          </button>
          <button 
            onClick={onOpenSettings}
            className="w-full flex items-center gap-3 px-3 py-2 text-xs text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200 rounded-lg transition-colors"
          >
            <Settings size={14} />
            <span className="font-medium">Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
