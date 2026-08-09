import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { InterviewEvaluation } from '../types';
import { ScoreCard } from '../components/ScoreCard';
import { SkillChart } from '../components/SkillChart';
import { ThumbsUp, ThumbsDown, FileText, ArrowLeft, RefreshCw, Sparkles } from 'lucide-react';

export const InterviewResults: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();

  const [evaluation, setEvaluation] = useState<InterviewEvaluation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;
    setIsLoading(true);
    api.getInterviewResults(sessionId)
      .then((data) => {
        setEvaluation(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load evaluation results:', err);
        setErrorMsg('Generating interview evaluation report using local LLM...');
        // Retry once after 3 seconds if LLM evaluation is running asynchronously
        setTimeout(() => {
          api.getInterviewResults(sessionId)
            .then((data) => {
              setEvaluation(data);
              setIsLoading(false);
              setErrorMsg(null);
            })
            .catch((rErr) => {
              setErrorMsg(rErr?.response?.data?.detail || 'Evaluation failed. Please try again.');
              setIsLoading(false);
            });
        }, 3000);
      });
  }, [sessionId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-apple-black text-white flex flex-col items-center justify-center space-y-4 p-6 font-sf">
        <RefreshCw className="w-10 h-10 text-apple-blue-dark animate-spin" />
        <h2 className="text-xl font-semibold">Generating AI Evaluation Report...</h2>
        <p className="text-sm text-gray-400 max-w-md text-center">
          Analyzing interview transcript with local Qwen3 model to compile evidence-based score breakdown and hiring recommendation.
        </p>
      </div>
    );
  }

  if (errorMsg || !evaluation) {
    return (
      <div className="min-h-screen bg-apple-black text-white flex flex-col items-center justify-center p-6 font-sf">
        <div className="bg-apple-tile-dark p-8 rounded-apple-lg border border-white/10 max-w-md text-center space-y-4">
          <p className="text-rose-400 text-sm">{errorMsg || 'Could not load evaluation report.'}</p>
          <button
            onClick={() => navigate('/interview/setup')}
            className="px-6 py-2.5 rounded-apple-pill bg-apple-blue text-white font-medium text-sm"
          >
            Start New Interview
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-apple-black text-white flex flex-col font-sf pb-16">
      {/* Top Header */}
      <header className="h-16 bg-apple-tile-dark/80 border-b border-white/10 px-6 flex items-center justify-between sticky top-0 z-40 backdrop-blur-lg">
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-apple-blue-dark" />
          <h1 className="text-base font-semibold text-white">Interview Complete</h1>
        </div>
        <button
          onClick={() => navigate('/interview/setup')}
          className="flex items-center gap-2 px-4 py-2 rounded-apple-pill bg-white/10 border border-white/20 text-xs font-medium hover:bg-white/20 transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>New Interview</span>
        </button>
      </header>

      {/* Results Content */}
      <main className="max-w-5xl mx-auto w-full px-6 pt-8 space-y-8">
        {/* ScoreCard Header Component */}
        <ScoreCard evaluation={evaluation} />

        {/* Executive Summary */}
        <div className="bg-apple-tile-dark/70 rounded-apple-lg border border-white/10 p-6 space-y-3">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <FileText className="w-5 h-5 text-apple-blue-dark" />
            <h3 className="text-lg font-semibold text-white">Executive Summary</h3>
          </div>
          <p className="text-gray-300 text-sm leading-relaxed font-normal">
            {evaluation.summary}
          </p>
        </div>

        {/* Strengths & Weaknesses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Strengths */}
          <div className="bg-apple-tile-dark/70 rounded-apple-lg border border-emerald-500/20 p-6 space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 border-b border-emerald-500/20 pb-3">
              <ThumbsUp className="w-5 h-5" />
              <h3 className="text-lg font-semibold text-white">Observed Strengths</h3>
            </div>
            <ul className="space-y-2">
              {evaluation.strengths.map((str, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-gray-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Weaknesses */}
          <div className="bg-apple-tile-dark/70 rounded-apple-lg border border-rose-500/20 p-6 space-y-3">
            <div className="flex items-center gap-2 text-rose-400 border-b border-rose-500/20 pb-3">
              <ThumbsDown className="w-5 h-5" />
              <h3 className="text-lg font-semibold text-white">Areas for Growth</h3>
            </div>
            <ul className="space-y-2">
              {evaluation.weaknesses.map((wk, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-gray-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-2 shrink-0" />
                  <span>{wk}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Skill Evidence & Analytics */}
        <SkillChart
          skillScores={evaluation.skill_scores}
          analytics={{
            durationFormatted: evaluation.interview_duration_formatted,
            questionsAsked: evaluation.questions_asked,
            candidateSpeakingPct: evaluation.candidate_speaking_pct,
            aiSpeakingPct: evaluation.ai_speaking_pct,
            avgResponseTimeSec: evaluation.average_response_time_sec
          }}
        />
      </main>
    </div>
  );
};
