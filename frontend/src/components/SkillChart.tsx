import React from 'react';
import { SkillScore } from '../types';
import { CheckCircle2, Quote, BarChart2, Clock, HelpCircle, User, Bot, Zap } from 'lucide-react';

interface SkillChartProps {
  skillScores: SkillScore[];
  analytics?: {
    durationFormatted?: string;
    questionsAsked?: number;
    candidateSpeakingPct?: number;
    aiSpeakingPct?: number;
    avgResponseTimeSec?: number;
  };
}

export const SkillChart: React.FC<SkillChartProps> = ({ skillScores, analytics }) => {
  return (
    <div className="space-y-6">
      {/* Analytics Cards Row */}
      {analytics && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="bg-apple-tile-dark/80 p-3.5 rounded-apple-md border border-white/10 flex flex-col items-center text-center">
            <Clock className="w-4 h-4 text-apple-blue-dark mb-1" />
            <span className="text-[11px] text-gray-400 uppercase tracking-wider">Duration</span>
            <span className="text-lg font-semibold text-white mt-0.5">{analytics.durationFormatted || '10:00'}</span>
          </div>

          <div className="bg-apple-tile-dark/80 p-3.5 rounded-apple-md border border-white/10 flex flex-col items-center text-center">
            <HelpCircle className="w-4 h-4 text-emerald-400 mb-1" />
            <span className="text-[11px] text-gray-400 uppercase tracking-wider">Questions</span>
            <span className="text-lg font-semibold text-white mt-0.5">{analytics.questionsAsked || 0}</span>
          </div>

          <div className="bg-apple-tile-dark/80 p-3.5 rounded-apple-md border border-white/10 flex flex-col items-center text-center">
            <User className="w-4 h-4 text-sky-400 mb-1" />
            <span className="text-[11px] text-gray-400 uppercase tracking-wider">Candidate Speaking</span>
            <span className="text-lg font-semibold text-white mt-0.5">{analytics.candidateSpeakingPct || 0}%</span>
          </div>

          <div className="bg-apple-tile-dark/80 p-3.5 rounded-apple-md border border-white/10 flex flex-col items-center text-center">
            <Bot className="w-4 h-4 text-purple-400 mb-1" />
            <span className="text-[11px] text-gray-400 uppercase tracking-wider">AI Speaking</span>
            <span className="text-lg font-semibold text-white mt-0.5">{analytics.aiSpeakingPct || 0}%</span>
          </div>

          <div className="bg-apple-tile-dark/80 p-3.5 rounded-apple-md border border-white/10 flex flex-col items-center text-center col-span-2 sm:col-span-1">
            <Zap className="w-4 h-4 text-amber-400 mb-1" />
            <span className="text-[11px] text-gray-400 uppercase tracking-wider">Avg Latency</span>
            <span className="text-lg font-semibold text-white mt-0.5">{analytics.avgResponseTimeSec || 2.8} s</span>
          </div>
        </div>
      )}

      {/* Skill Evidence Section */}
      <div className="bg-apple-tile-dark/70 rounded-apple-lg border border-white/10 p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-white/10 pb-3">
          <BarChart2 className="w-5 h-5 text-apple-blue-dark" />
          <h3 className="text-lg font-semibold text-white">
            Evidence-Based Skill Analysis
          </h3>
        </div>

        <div className="space-y-4">
          {skillScores.length === 0 ? (
            <p className="text-gray-400 text-sm italic">No specific skill evidence scores available.</p>
          ) : (
            skillScores.map((item, idx) => {
              const pct = Math.min(Math.max((item.score / 10) * 100, 0), 100);
              return (
                <div key={idx} className="bg-apple-tile-dark-2 p-4 rounded-apple-md border border-white/5 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-white flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      {item.skill}
                    </span>
                    <span className="font-semibold text-apple-blue-dark">{item.score.toFixed(1)} / 10</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-black/40 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {/* Quoted Transcript Evidence */}
                  <div className="flex items-start gap-2 bg-black/30 p-2.5 rounded-apple-sm text-xs text-gray-300 border border-white/5 mt-2">
                    <Quote className="w-3.5 h-3.5 text-apple-blue-dark shrink-0 mt-0.5" />
                    <p className="italic">{item.evidence}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
