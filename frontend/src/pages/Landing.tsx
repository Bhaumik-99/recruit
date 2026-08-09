import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Mic, Cpu, ShieldCheck, ArrowRight, Play } from 'lucide-react';

export const Landing: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-apple-black text-white flex flex-col font-sf">
      {/* Top Global Nav Bar */}
      <nav className="h-11 bg-apple-black/90 border-b border-white/10 px-6 flex items-center justify-between sticky top-0 z-50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-apple-blue-dark" />
          <span className="text-sm font-semibold tracking-tight text-white">AI Recruiter</span>
        </div>
        <div className="flex items-center gap-4 text-xs font-normal text-gray-300">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#pipeline" className="hover:text-white transition-colors">Local Pipeline</a>
          <button
            onClick={() => navigate('/interview/setup')}
            className="px-4 py-1.5 rounded-apple-pill bg-apple-blue text-white font-medium hover:bg-apple-blue-focus transition-all text-xs"
          >
            Start Interview
          </button>
        </div>
      </nav>

      {/* Hero Tile - Full Bleed Dark Tile */}
      <section className="relative py-24 md:py-32 px-6 flex flex-col items-center justify-center text-center bg-gradient-to-b from-apple-black via-apple-tile-dark to-apple-black border-b border-white/10">
        <div className="max-w-4xl space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-apple-pill bg-apple-blue/15 border border-apple-blue/30 text-apple-blue-dark text-xs font-medium tracking-wide uppercase">
            <Cpu className="w-3.5 h-3.5" />
            <span>Local Qwen3 LLM • faster-whisper STT • Piper TTS</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-semibold tracking-apple-hero text-white leading-tight">
            AI-powered interviews.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-apple-blue-dark via-sky-300 to-indigo-300">
              Built for smarter hiring.
            </span>
          </h1>

          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto font-normal leading-relaxed">
            Conduct adaptive technical interviews with an AI recruiter that listens, thinks, and evaluates candidates in real time.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => navigate('/interview/setup')}
              className="w-full sm:w-auto px-8 py-3.5 rounded-apple-pill bg-apple-blue hover:bg-apple-blue-focus text-white font-medium text-base shadow-apple-product flex items-center justify-center gap-2 transition-all transform active:scale-95"
            >
              <span>Start Interview</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => navigate('/interview/setup')}
              className="w-full sm:w-auto px-8 py-3.5 rounded-apple-pill bg-white/10 hover:bg-white/15 border border-white/20 text-white font-medium text-base flex items-center justify-center gap-2 transition-all"
            >
              <Play className="w-4 h-4 text-apple-blue-dark" />
              <span>View Demo</span>
            </button>
          </div>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section id="features" className="py-20 px-6 max-w-6xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl md:text-4xl font-semibold tracking-apple-tight text-white">
            Architected for Voice-First Recruitment
          </h2>
          <p className="text-gray-400 text-base max-w-xl mx-auto">
            Zero cloud LLM vendor lock-in. Powered by dynamic conversation state, Whisper speech recognition, and evidence-based scoring.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-apple-tile-dark/80 p-6 rounded-apple-lg border border-white/10 space-y-3 shadow-apple-card">
            <div className="w-10 h-10 rounded-apple-md bg-apple-blue/20 flex items-center justify-center text-apple-blue-dark">
              <Mic className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">Real-Time Voice Streaming</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Bi-directional WebSocket streaming with sub-second STT speech recognition and natural Piper TTS synthesis.
            </p>
          </div>

          <div className="bg-apple-tile-dark/80 p-6 rounded-apple-lg border border-white/10 space-y-3 shadow-apple-card">
            <div className="w-10 h-10 rounded-apple-md bg-purple-500/20 flex items-center justify-center text-purple-400">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">Adaptive Follow-Up Questions</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Dynamic local Ollama + Qwen3 8B model adjusts question difficulty based on candidate depth and performance.
            </p>
          </div>

          <div className="bg-apple-tile-dark/80 p-6 rounded-apple-lg border border-white/10 space-y-3 shadow-apple-card">
            <div className="w-10 h-10 rounded-apple-md bg-emerald-500/20 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">Evidence-Based Evaluation</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Generates explicit transcript quotes backing up skill scores, hiring recommendations, and candidate analytics.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 border-t border-white/10 bg-apple-black text-center text-xs text-gray-500">
        <p>AI Recruiter Platform • Engineering Demonstration for Voice-First Recruitment</p>
      </footer>
    </div>
  );
};
