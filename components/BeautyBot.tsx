'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Bot, User, Loader2 } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export function BeautyBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        "Hello! I am BeautyBot, your expert AI beauty advisor. Ask me anything about cosmetics, skincare routines, ingredient science, product pricing, or beauty tips!",
    },
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [isOpen, messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;

    const userText = input.trim();
    setInput('');
    const newMessages: ChatMessage[] = [...messages, { role: 'user', content: userText }];
    setMessages(newMessages);
    setIsSending(true);

    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to get AI response');
      }

      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            "I'm sorry, I encountered a temporary connection issue. Please ask your beauty or skincare question again!",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      {/* Floating Chat Trigger Button in Fixed Bottom-Right Position */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="group relative flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-gradient-to-r from-pink-600 to-rose-600 text-white font-semibold shadow-2xl hover:scale-105 transition-all duration-300"
          aria-label="Open BeautyBot"
        >
          <Sparkles className="h-5 w-5 animate-pulse text-pink-200" />
          <span className="text-xs uppercase tracking-wider font-sans-clean">BeautyBot</span>
        </button>
      </div>

      {/* Chat Window Dialog */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-full max-w-sm sm:max-w-md bg-[#1A1318] border border-pink-500/30 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[520px]">
          
          {/* Chat Header */}
          <div className="flex items-center justify-between px-5 py-4 bg-[#161014] border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 to-rose-500 flex items-center justify-center text-white shadow-md">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-serif-luxury text-base font-medium text-white">BeautyBot AI</h3>
                <p className="text-[10px] text-pink-300">Cosmetics, Skincare & Beauty Expert</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-white/50 hover:text-white rounded-full hover:bg-white/10 transition-colors"
              aria-label="Close Chat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages Scrollable Thread */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#120E11]/90">
            {messages.map((msg, index) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={index}
                  className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 ${
                      isUser
                        ? 'bg-pink-600 text-white'
                        : 'bg-gradient-to-tr from-pink-500 to-rose-500 text-white'
                    }`}
                  >
                    {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                  </div>

                  <div
                    className={`max-w-[78%] px-4 py-3 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      isUser
                        ? 'bg-pink-600 text-white rounded-tr-none shadow'
                        : 'bg-white/10 border border-white/10 text-white/90 rounded-tl-none shadow'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-pink-500 to-rose-500 text-white flex items-center justify-center shrink-0">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="px-4 py-3 rounded-2xl bg-white/10 border border-white/10 text-white/70 flex items-center gap-2 text-xs">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-pink-400" />
                  <span>Consulting beauty & skincare database...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Prompt Suggestion Chips */}
          <div className="px-3 py-2 bg-[#161014] border-t border-white/10 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {[
              'Best Vitamin C serum?',
              'How much is the face cream?',
              'Morning skincare routine tip',
            ].map((suggestion, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setInput(suggestion)}
                className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-white/70 hover:bg-white/15 whitespace-nowrap shrink-0 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>

          {/* Chat Input Bar */}
          <form onSubmit={handleSend} className="p-3 bg-[#161014] border-t border-white/10 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about skincare, cosmetics, or prices..."
              className="flex-1 px-4 py-2.5 bg-white/5 border border-white/15 rounded-full text-xs text-white placeholder-white/40 focus:outline-none focus:border-pink-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              className="p-2.5 rounded-full bg-pink-600 text-white hover:bg-pink-500 disabled:opacity-40 transition-colors shadow-sm"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

        </div>
      )}
    </>
  );
}
