import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, MessageCircle, RefreshCw } from 'lucide-react';

interface MentorChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  guestName: string;
}

interface ChatMessage {
  id: string;
  sender: 'mentor' | 'guest';
  text: string;
}

export const MentorChatDrawer: React.FC<MentorChatDrawerProps> = ({
  isOpen,
  onClose,
  guestName,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'mentor',
      text: `Kia ora ${guestName || 'Friend'}! Studio AI in the building! I'm your principal creative mentor & assistant editor here at Port Waikato (Pee Dub). What wave are we charging today? Vector art, dub beats, or comic panels? Let's get stoked! Catch you on the next set. 🤙`,
    },
  ]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'guest',
      text: input,
    };

    setMessages((prev) => [...prev, userMsg]);
    const promptText = input;
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/gemini/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptText,
          guestName,
          context: 'Studio AI Port Waikato Sovereign Studio',
        }),
      });

      const data = await res.json();
      const replyText =
        data.reply ||
        "Stoked to ride this wave with you, legend! Let's carve up some magic! Catch you on the next set. 🤙";

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'mentor',
          text: replyText,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'mentor',
          text: "Heavy swell hit the line! But keep that stoked energy high! Catch you on the next set. 🤙",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-96 bg-[#050505] border-l-2 border-[#00FF88] shadow-[0_0_50px_rgba(0,255,136,0.2)] flex flex-col justify-between">
      {/* Header */}
      <div className="p-4 bg-[#111] border-b border-[#262626] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#00FF88] text-black font-extrabold flex items-center justify-center text-sm shadow-[0_0_10px_#00FF88]">
            🤙
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-white font-heading uppercase">
              STUDIO AI MENTOR
            </h3>
            <span className="text-[10px] font-mono text-[#00FF88]">
              SURF SLANG · ZERO DEV JARGON
            </span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-[#222]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages List */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 font-mono text-xs">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'guest' ? 'items-end' : 'items-start'}`}
          >
            <span className="text-[9px] text-neutral-500 mb-1">
              {msg.sender === 'guest' ? guestName || 'You' : 'Studio AI Mentor'}
            </span>
            <div
              className={`p-3 rounded-2xl max-w-[85%] font-sans text-xs leading-relaxed ${
                msg.sender === 'guest'
                  ? 'bg-[#F27D26] text-black font-bold rounded-tr-none'
                  : 'bg-[#161616] border border-[#262626] text-white rounded-tl-none'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-2 text-neutral-400 text-xs font-mono">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#00FF88]" />
            <span>Reading the swell line...</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Field */}
      <div className="p-4 bg-[#111] border-t border-[#262626]">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask mentor for surf advice or edit tips..."
            className="flex-1 bg-[#050505] border border-[#333] focus:border-[#00FF88] text-white px-3 py-2 rounded-xl text-xs font-mono focus:outline-none"
          />
          <button
            onClick={handleSendMessage}
            disabled={isLoading}
            className="bg-[#00FF88] hover:bg-[#00cc6e] text-black font-extrabold px-4 py-2 rounded-xl text-xs flex items-center justify-center transition-transform active:scale-95 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
