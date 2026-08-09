import React from 'react';
import { InterviewEvaluation } from '../types';
import { Award, CheckCircle, Brain, MessageSquare, Briefcase } from 'lucide-react';

interface ScoreCardProps {
  evaluation: InterviewEvaluation;
}

export const ScoreCard: React.FC<ScoreCardProps> = ({ evaluation }) => {
  const getRecommendationBadge = (rec: string) => {
    switch (rec.toUpperCase()) {
      case 'STRONG HIRE':
        return 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400';
      case 'HIRE':
        return 'bg-sky-500/20 border-sky-500/50 text-sky-400';
      case 'WEAK HIRE':
        return 'bg-amber-500/20 border-amber-500/50 text-amber-400';
      default:
        return 'bg-rose-500/20 border-rose-500/50 text-rose-400';
    }
  };

  const scores = [
    { label: 'Technical Skills', score: evaluation.technical_score, icon: Brain },
    { label: 'Problem Solving', score: evaluation.problem_solving_score, icon: CheckCircle },
    { label: 'Communication', score: evaluation.communication_score, icon: MessageSquare },
    { label: 'Role Fit', score: evaluation.role_fit_score, icon: Briefcase },
  ];

  return (
    <div className="bg-apple-tile-dark/70 rounded-apple-lg border border-white/10 p-6 shadow-apple-card space-y-6">
      {/* Top Header & Overall Score */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-white/10">
        <div>
          <span className="text-xs uppercase tracking-wider text-apple-blue-dark font-semibold">
            AI Recruiter Evaluation
          </span>
          <h2 className="text-3xl font-semibold text-white mt-1">
            Interview Results
          </h2>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-center">
            <div className="text-4xl font-bold text-white tracking-tight">
              {evaluation.overall_score.toFixed(1)} <span className="text-lg font-normal text-gray-400">/ 10</span>
            </div>
            <span className="text-xs text-gray-400 uppercase tracking-wider">Overall Score</span>
          </div>

          <div className={`px-4 py-2 rounded-apple-pill border text-sm font-semibold tracking-wide flex items-center gap-2 ${getRecommendationBadge(evaluation.recommendation)}`}>
            <Award className="w-4 h-4" />
            <span>{evaluation.recommendation.toUpperCase()}</span>
          </div>
        </div>
      </div>

      {/* Sub-Score Breakdown Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {scores.map((item) => {
          const Icon = item.icon;
          const pct = Math.min(Math.max((item.score / 10) * 100, 0), 100);
          return (
            <div key={item.label} className="bg-apple-tile-dark-2 p-4 rounded-apple-md border border-white/5 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-gray-300 font-medium">
                  <Icon className="w-4 h-4 text-apple-blue-dark" />
                  <span>{item.label}</span>
                </div>
                <span className="text-white font-semibold">{item.score.toFixed(1)} / 10</span>
              </div>
              <div className="w-full bg-black/40 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-apple-blue-dark h-full rounded-full transition-all duration-1000"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
