import React, { useEffect, useRef } from 'react';
import { Message } from '../types';
import { Bot, User } from 'lucide-react';

interface TranscriptProps {
  messages: Message[];
}

export const Transcript: React.FC<TranscriptProps> = ({ messages }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="flex flex-col h-full bg-apple-tile-dark/60 rounded-apple-lg border border-white/10 p-4 md:p-6 overflow-hidden">
      <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
        <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">
          Real-Time Transcript
        </h3>
        <span className="text-xs text-gray-400">
          {messages.length} message{messages.length === 1 ? '' : 's'}
        </span>
      </div>

      <div ref={containerRef} className="flex-1 overflow-y-auto space-y-4 pr-2">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-500 text-sm">
            <Bot className="w-8 h-8 mb-2 opacity-40" />
            <p>Interview conversation will stream here in real time...</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isAI = msg.speaker === 'ai';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 text-sm leading-relaxed ${isAI ? 'justify-start' : 'justify-end'}`}
              >
                {isAI && (
                  <div className="w-8 h-8 rounded-full bg-apple-blue/20 border border-apple-blue/40 flex items-center justify-center shrink-0 mt-1">
                    <Bot className="w-4 h-4 text-apple-blue-dark" />
                  </div>
                )}

                <div className={`max-w-[80%] rounded-apple-lg p-3.5 ${
                  isAI
                    ? 'bg-apple-tile-dark-2 text-white border border-white/10'
                    : 'bg-apple-blue text-white ml-auto'
                }`}>
                  <div className="flex items-center justify-between gap-4 mb-1">
                    <span className="text-xs font-medium text-gray-300">
                      {isAI ? 'AI Interviewer' : 'You'}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                  <p className="whitespace-pre-wrap text-[15px] font-normal leading-snug">
                    {msg.text}
                  </p>
                </div>

                {!isAI && (
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0 mt-1">
                    <User className="w-4 h-4 text-emerald-400" />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
