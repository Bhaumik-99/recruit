import React from 'react';
import { AvatarState } from '../types';
import { Bot, Mic, Cpu, Volume2 } from 'lucide-react';

interface InterviewerAvatarProps {
  state: AvatarState;
}

export const InterviewerAvatar: React.FC<InterviewerAvatarProps> = ({ state }) => {
  return (
    <div className="relative flex flex-col items-center justify-center py-6">
      {/* Dynamic Animated Glow Backdrops */}
      <div className="relative w-40 h-40 flex items-center justify-center">
        {state === 'Listening' && (
          <>
            <div className="absolute inset-0 rounded-full bg-apple-blue/20 animate-ping opacity-75" />
            <div className="absolute -inset-4 rounded-full bg-emerald-500/20 blur-xl animate-pulse" />
          </>
        )}

        {state === 'Thinking' && (
          <div className="absolute -inset-4 rounded-full bg-purple-500/25 blur-2xl animate-orb-glow" />
        )}

        {state === 'Speaking' && (
          <>
            <div className="absolute -inset-6 rounded-full bg-apple-blue/30 blur-2xl animate-pulse" />
            <div className="absolute -inset-2 rounded-full border-2 border-apple-blue/50 animate-ping" />
          </>
        )}

        {/* Central Orb Container */}
        <div className={`relative w-36 h-36 rounded-full flex flex-col items-center justify-center shadow-apple-product transition-all duration-500 border ${
          state === 'Listening'
            ? 'bg-gradient-to-tr from-emerald-900/40 via-apple-tile-dark-2 to-emerald-600/30 border-emerald-500/40 scale-105'
            : state === 'Thinking'
            ? 'bg-gradient-to-tr from-purple-950/50 via-apple-tile-dark to-indigo-800/40 border-purple-500/40 scale-100'
            : state === 'Speaking'
            ? 'bg-gradient-to-tr from-sky-950/60 via-apple-tile-dark-2 to-apple-blue/40 border-apple-blue/60 scale-110'
            : 'bg-apple-tile-dark-2 border-white/10 scale-100'
        }`}>
          {/* Inner Icon */}
          <div className="z-10 p-3 rounded-full bg-apple-black/40 border border-white/10 backdrop-blur-md">
            {state === 'Listening' && <Mic className="w-8 h-8 text-emerald-400 animate-bounce" />}
            {state === 'Thinking' && <Cpu className="w-8 h-8 text-purple-400 animate-spin" style={{ animationDuration: '4s' }} />}
            {state === 'Speaking' && <Volume2 className="w-8 h-8 text-apple-blue-dark animate-pulse" />}
            {state === 'Idle' && <Bot className="w-8 h-8 text-white/70" />}
          </div>

          {/* Real-time Visualizer Waves */}
          {state === 'Speaking' && (
            <div className="absolute bottom-6 flex items-center gap-1">
              <span className="w-1 h-3 bg-apple-blue-dark rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
              <span className="w-1 h-6 bg-apple-blue-dark rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
              <span className="w-1 h-4 bg-apple-blue-dark rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
              <span className="w-1 h-7 bg-apple-blue-dark rounded-full animate-pulse" style={{ animationDelay: '450ms' }} />
              <span className="w-1 h-2 bg-apple-blue-dark rounded-full animate-pulse" style={{ animationDelay: '600ms' }} />
            </div>
          )}
        </div>
      </div>

      {/* State Badge */}
      <div className="mt-4 flex items-center gap-2 px-3 py-1 rounded-apple-pill border border-white/10 bg-apple-tile-dark/80 backdrop-blur-md">
        <span className={`w-2 h-2 rounded-full ${
          state === 'Listening' ? 'bg-emerald-400 animate-ping' :
          state === 'Thinking' ? 'bg-purple-400 animate-pulse' :
          state === 'Speaking' ? 'bg-apple-blue-dark animate-ping' : 'bg-gray-400'
        }`} />
        <span className="text-xs tracking-wide font-medium uppercase text-gray-300">
          AI Interviewer • {state}
        </span>
      </div>
    </div>
  );
};
