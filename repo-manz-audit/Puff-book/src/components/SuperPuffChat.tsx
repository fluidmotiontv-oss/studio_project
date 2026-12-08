import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { audioEngine } from '../utils/audioEngine';
import {
  Send,
  Sparkles,
  Bot,
  User,
  Swords,
  HeartHandshake,
  BookOpen,
  Volume2,
  RefreshCw,
  Cpu,
  Loader2,
} from 'lucide-react';

interface SuperPuffChatProps {
  childName: string;
  theme: string;
}

export const SuperPuffChat: React.FC<SuperPuffChatProps> = ({ childName, theme }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'model',
      text: `Kia ora mate! I'm Super Puff, your Dragon 9 cosmic co-pilot! 🐉✨ Welcome to our sovereign creative mesh. Are you ready to color the fluid motion of the future? Ask me anything about free speech, simple quantum mechanics, or switch to the Ruthless Logic Arena if you think you can out-debate a 9-dimensional dragon! Chur!`,
      timestamp: 'Just now',
      modelUsed: 'gemini-3.5-flash',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<
    'gemini-3.1-pro-preview' | 'gemini-3.5-flash' | 'gemini-3.1-flash-lite'
  >('gemini-3.5-flash');
  const [chatMode, setChatMode] = useState<'companion' | 'ruthless_arena' | 'coloring_buddy'>('companion');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || isLoading) return;

    audioEngine.playBubblePop();

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setInputText('');
    setIsLoading(true);

    try {
      // Send conversation history to backend /api/chat
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newHistory.map((m) => ({
            role: m.role,
            text: m.text,
          })),
          model: selectedModel,
          mode: chatMode,
          childName,
          theme,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to communicate with Dragon 9');
      }

      const botMessage: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: data.modelUsed || selectedModel,
        mode: chatMode,
      };

      setMessages((prev) => [...prev, botMessage]);
      audioEngine.playBubblePop();
    } catch (error: any) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'model',
          text: `Chur bro, looks like our sovereign mesh node had a momentary quantum flicker! But don't stress: free speech never goes offline. Here's a tip: "${error?.message || 'Check connection'}". Let's synchronise again!`,
          timestamp: 'Now',
          modelUsed: selectedModel,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const starterPills = [
    {
      label: 'Why does free speech matter?',
      prompt: 'Explain to me and a kid why freedom of speech is essential for science and art, using Kiwi humor!',
    },
    {
      label: 'Debate: Is time an illusion?',
      mode: 'ruthless_arena' as const,
      prompt: 'I argue that time is merely a human construct and has no physical reality. Dismantle my premise in the Ruthless Logic Arena!',
    },
    {
      label: 'How does 528Hz heal?',
      prompt: 'Explain the science of 432Hz and 528Hz frequencies simply like I am 8 years old!',
    },
    {
      label: 'Coloring tips for Page 3',
      mode: 'coloring_buddy' as const,
      prompt: `Super Puff, what cosmic colors should I use on the Molecular Machine mandala for ${childName}?`,
    },
  ];

  return (
    <div className="flex flex-col h-[650px] bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-cyan-500/20 shadow-2xl overflow-hidden">
      {/* Chat Top Header & Mode Toggles */}
      <div className="p-4 bg-slate-950/90 border-b border-cyan-500/20 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-xl shadow-lg shadow-emerald-500/30">
              🐲
            </div>
            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-slate-950 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-sm font-bold text-slate-100 font-['Fredoka']">
                Super Puff (Dragon 9)
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 bg-cyan-950 text-cyan-300 rounded border border-cyan-800">
                AI Companion
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Kiwi Humor • Free Speech Champion • Sovereign Co-pilot
            </p>
          </div>
        </div>

        {/* Chat Mode & Model Selectors */}
        <div className="flex items-center space-x-2 flex-wrap">
          {/* Mode Switcher */}
          <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setChatMode('companion')}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium flex items-center space-x-1 transition-all ${
                chatMode === 'companion'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              <span>Companion</span>
            </button>

            <button
              onClick={() => {
                setChatMode('ruthless_arena');
                setSelectedModel('gemini-3.1-pro-preview');
              }}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium flex items-center space-x-1 transition-all ${
                chatMode === 'ruthless_arena'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Ruthless Logic Arena: high-stakes debate challenging premises"
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Logic Arena</span>
            </button>

            <button
              onClick={() => setChatMode('coloring_buddy')}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium flex items-center space-x-1 transition-all ${
                chatMode === 'coloring_buddy'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Coloring</span>
            </button>
          </div>

          {/* Model Selector Affordance */}
          <div className="flex items-center bg-slate-900 px-2 py-1 rounded-xl border border-slate-800 text-[11px] font-mono">
            <Cpu className="w-3.5 h-3.5 text-cyan-400 mr-1.5" />
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value as any)}
              className="bg-transparent text-slate-300 focus:outline-none cursor-pointer"
            >
              <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview (Complex / Debate)</option>
              <option value="gemini-3.5-flash">gemini-3.5-flash (General Chat)</option>
              <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Fast Queries)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Ruthless Arena Banner Warning if active */}
      {chatMode === 'ruthless_arena' && (
        <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-amber-950 px-4 py-2 border-b border-rose-500/30 flex items-center justify-between text-xs text-rose-200">
          <div className="flex items-center space-x-2">
            <Swords className="w-4 h-4 text-rose-400 animate-bounce" />
            <span className="font-bold">RUTHLESS LOGIC ARENA ACTIVE:</span>
            <span>Dragon 9 will stress-test your premises with Kiwi wit. No fallacies allowed!</span>
          </div>
          <span className="font-mono text-[10px] text-amber-300 bg-black/40 px-2 py-0.5 rounded">
            Model: gemini-3.1-pro-preview
          </span>
        </div>
      )}

      {/* Scrollable Message Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => {
          const isUser = message.role === 'user';
          return (
            <div
              key={message.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm shadow-md ${
                  isUser
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'bg-emerald-600 text-white'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : '🐲'}
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-[82%] rounded-2xl p-4 shadow-lg ${
                  isUser
                    ? 'bg-gradient-to-br from-cyan-600 to-blue-600 text-white rounded-tr-none'
                    : message.mode === 'ruthless_arena'
                    ? 'bg-slate-950 border border-rose-500/40 text-slate-200 rounded-tl-none'
                    : 'bg-slate-950 border border-cyan-500/20 text-slate-200 rounded-tl-none'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono opacity-70 mb-1">
                  <span>{isUser ? childName || 'Creator' : 'Super Puff (Dragon 9)'}</span>
                  <span>{message.timestamp}</span>
                </div>
                <div className="text-sm font-sans whitespace-pre-wrap leading-relaxed">
                  {message.text}
                </div>
                {message.modelUsed && !isUser && (
                  <div className="mt-2 text-[10px] font-mono text-cyan-400/60 flex items-center space-x-1">
                    <span>⚡ Processed with {message.modelUsed}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
              🐲
            </div>
            <div className="bg-slate-950 border border-cyan-500/20 rounded-2xl rounded-tl-none p-4 flex items-center space-x-2 text-cyan-300">
              <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
              <span className="text-xs font-mono">
                Super Puff is thinking with {selectedModel}...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Starters */}
      <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800/80 overflow-x-auto flex items-center space-x-2 no-scrollbar">
        {starterPills.map((pill, idx) => (
          <button
            key={idx}
            onClick={() => {
              if (pill.mode) setChatMode(pill.mode);
              handleSendMessage(pill.prompt);
            }}
            className="shrink-0 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 rounded-full border border-slate-800 hover:border-cyan-500/40 text-xs font-medium transition-all"
          >
            ★ {pill.label}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <div className="p-4 bg-slate-950/90 border-t border-cyan-500/20">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              chatMode === 'ruthless_arena'
                ? 'Challenge Dragon 9 in the Ruthless Logic Arena...'
                : 'Chat with Super Puff about art, free speech, or science...'
            }
            className="flex-1 bg-slate-900 border border-slate-700 focus:border-cyan-400 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-400 transition-all font-sans"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="px-5 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-slate-950 font-bold rounded-xl shadow-lg shadow-cyan-500/30 flex items-center justify-center space-x-1.5 disabled:opacity-40 disabled:hover:from-cyan-500 transition-all"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
