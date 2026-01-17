
import React from 'react';
import { Message } from '../types';
import { Globe, Image as ImageIcon, ExternalLink, User, Sparkles, Download, Pin, PinOff } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
  onTogglePin?: (id: string) => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, onTogglePin }) => {
  const isUser = message.role === 'user';

  const downloadImage = (url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `aispy-gen-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={`flex w-full group/msg-container ${isUser ? 'justify-end mb-6' : 'justify-start mb-10'}`}>
      <div className={`flex gap-4 w-full max-w-3xl ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {!isUser && (
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-emerald-500 mt-1">
            <Sparkles size={16} />
          </div>
        )}
        
        <div className={`flex flex-col gap-2 relative ${isUser ? 'items-end' : 'items-start flex-1'}`}>
          {/* Pin Button */}
          {onTogglePin && (
            <button 
              onClick={() => onTogglePin(message.id)}
              className={`absolute top-0 opacity-0 group-hover/msg-container:opacity-100 transition-all p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-indigo-400 z-10 ${isUser ? '-left-10' : '-right-10'}`}
              title={message.isPinned ? "Unpin message" : "Pin message"}
            >
              {message.isPinned ? <PinOff size={14} className="fill-indigo-400 text-indigo-400" /> : <Pin size={14} />}
            </button>
          )}

          <div className={`rounded-2xl text-sm leading-relaxed transition-all ${
            message.isPinned ? 'ring-2 ring-indigo-500/30 bg-indigo-500/5' : ''
          } ${
            isUser 
              ? 'px-4 py-2.5 bg-zinc-800/80 text-zinc-100 border border-zinc-700/30 inline-block max-w-[85%]' 
              : 'bg-transparent text-zinc-200 w-full'
          }`}>
            {message.isPinned && (
              <div className="flex items-center gap-1.5 mb-2 text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
                <Pin size={10} className="fill-indigo-400" />
                Pinned Information
              </div>
            )}
            
            <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap">
              {message.content}
              {message.isThinking && !message.content && (
                <div className="flex gap-1.5 py-2">
                  <div className="w-1.5 h-1.5 bg-zinc-600 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-zinc-600 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-1.5 h-1.5 bg-zinc-600 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              )}
              {message.isThinking && message.content && <span className="typing-cursor"></span>}
            </div>

            {message.generatedImages && message.generatedImages.length > 0 && (
              <div className="mt-6 grid grid-cols-1 gap-6">
                {message.generatedImages.map((url, i) => (
                  <div key={i} className="rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl group relative bg-zinc-900 group/img">
                    <img src={url} alt="Generated AI" className="w-full h-auto object-cover max-h-[600px] transition-transform duration-700 group-hover/img:scale-[1.02]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity flex items-end justify-between p-4">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-white/10 backdrop-blur-md rounded-full text-white">
                          <ImageIcon size={16} />
                        </div>
                        <span className="text-[10px] font-semibold text-white/80 uppercase tracking-widest">AI Spy Gen</span>
                      </div>
                      <button 
                        onClick={() => downloadImage(url)}
                        className="p-2 bg-white/10 backdrop-blur-md hover:bg-white/20 rounded-full text-white transition-all active:scale-90"
                        title="Download"
                      >
                        <Download size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {!isUser && message.groundingLinks && message.groundingLinks.length > 0 && (
            <div className="mt-4 w-full">
              <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-500 uppercase tracking-[0.1em] mb-2 px-1">
                <Globe size={10} />
                Sources
              </div>
              <div className="flex flex-wrap gap-2">
                {message.groundingLinks.map((link, i) => (
                  <a 
                    key={i}
                    href={link.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900/50 border border-zinc-800 hover:border-zinc-600 hover:bg-zinc-800 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 transition-all group max-w-[180px]"
                  >
                    <span className="truncate">{link.title || 'Source'}</span>
                    <ExternalLink size={10} className="flex-shrink-0 opacity-0 group-hover:opacity-100" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {isUser && (
           <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white mt-1">
            <User size={16} />
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
