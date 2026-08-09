import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { InterviewRole, DifficultyLevel } from '../types';
import { Code, Brain, LineChart, Briefcase, BarChart3, Clock, Zap, ArrowRight, User } from 'lucide-react';

export const InterviewSetup: React.FC = () => {
  const navigate = useNavigate();

  const [candidateName, setCandidateName] = useState('Alex Morgan');
  const [selectedRole, setSelectedRole] = useState<InterviewRole>('Software Engineer');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>('Intermediate');
  const [selectedDuration, setSelectedDuration] = useState<number>(10);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const roles: { role: InterviewRole; icon: any; description: string }[] = [
    { role: 'Software Engineer', icon: Code, description: 'Python, Data Structures, System Design, Concurrency & APIs' },
    { role: 'ML Engineer', icon: Brain, description: 'ML Algorithms, PyTorch/TensorFlow, Model Serving, MLOps' },
    { role: 'Data Scientist', icon: LineChart, description: 'EDA, Statistical Modeling, SQL, Feature Engineering' },
    { role: 'Product Manager', icon: Briefcase, description: 'Roadmap Vision, User Analytics, Prioritization, UX' },
    { role: 'Data Analyst', icon: BarChart3, description: 'SQL Data Transformation, BI Dashboards, KPIs, A/B Testing' },
  ];

  const difficulties: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
  const durations = [5, 10, 15];

  const handleStartInterview = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const session = await api.createInterview({
        candidate_name: candidateName.trim() || 'Candidate',
        role: selectedRole,
        difficulty: selectedDifficulty,
        duration: selectedDuration
      });
      navigate(`/interview/${session.id}`);
    } catch (err: any) {
      console.error('Failed to create interview:', err);
      setErrorMsg(err?.response?.data?.detail || 'Could not connect to backend server.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-apple-black text-white flex flex-col font-sf px-6 py-12">
      <div className="max-w-3xl mx-auto w-full space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <span className="text-xs uppercase tracking-wider text-apple-blue-dark font-semibold">
            Interview Configuration
          </span>
          <h1 className="text-4xl font-semibold text-white tracking-apple-tight">
            Configure Your AI Interview
          </h1>
          <p className="text-gray-400 text-sm">
            Select your target role, difficulty level, and session time limit.
          </p>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-apple-md bg-rose-900/30 border border-rose-500/40 text-rose-300 text-sm">
            {errorMsg}
          </div>
        )}

        {/* Candidate Name Input */}
        <div className="bg-apple-tile-dark/70 rounded-apple-lg border border-white/10 p-5 space-y-3">
          <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider flex items-center gap-2">
            <User className="w-4 h-4 text-apple-blue-dark" />
            Candidate Name
          </label>
          <input
            type="text"
            value={candidateName}
            onChange={(e) => setCandidateName(e.target.value)}
            placeholder="Enter candidate full name"
            className="w-full px-4 py-3 rounded-apple-pill bg-apple-tile-dark-2 border border-white/15 text-white focus:outline-none focus:border-apple-blue text-sm"
          />
        </div>

        {/* Select Job Role */}
        <div className="space-y-3">
          <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
            1. Select Job Role
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {roles.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedRole === item.role;
              return (
                <button
                  key={item.role}
                  onClick={() => setSelectedRole(item.role)}
                  className={`p-4 rounded-apple-lg text-left border transition-all flex flex-col justify-between space-y-2 ${
                    isSelected
                      ? 'bg-apple-blue/20 border-apple-blue shadow-apple-card'
                      : 'bg-apple-tile-dark/60 border-white/10 hover:bg-apple-tile-dark'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white text-base">{item.role}</span>
                    <Icon className={`w-5 h-5 ${isSelected ? 'text-apple-blue-dark' : 'text-gray-400'}`} />
                  </div>
                  <p className="text-xs text-gray-400 leading-snug">{item.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Select Difficulty */}
        <div className="space-y-3">
          <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            2. Select Difficulty
          </label>
          <div className="grid grid-cols-3 gap-3">
            {difficulties.map((diff) => {
              const isSelected = selectedDifficulty === diff;
              return (
                <button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`py-3 px-4 rounded-apple-pill text-center font-medium text-sm border transition-all ${
                    isSelected
                      ? 'bg-apple-blue text-white border-apple-blue'
                      : 'bg-apple-tile-dark border-white/10 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  {diff}
                </button>
              );
            })}
          </div>
        </div>

        {/* Select Duration */}
        <div className="space-y-3">
          <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-apple-blue-dark" />
            3. Select Duration
          </label>
          <div className="grid grid-cols-3 gap-3">
            {durations.map((mins) => {
              const isSelected = selectedDuration === mins;
              return (
                <button
                  key={mins}
                  onClick={() => setSelectedDuration(mins)}
                  className={`py-3 px-4 rounded-apple-pill text-center font-medium text-sm border transition-all ${
                    isSelected
                      ? 'bg-apple-blue text-white border-apple-blue'
                      : 'bg-apple-tile-dark border-white/10 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  {mins} minutes
                </button>
              );
            })}
          </div>
        </div>

        {/* CTA Launch */}
        <div className="pt-4">
          <button
            onClick={handleStartInterview}
            disabled={isLoading}
            className="w-full py-4 rounded-apple-pill bg-apple-blue hover:bg-apple-blue-focus disabled:opacity-50 text-white font-semibold text-lg flex items-center justify-center gap-3 transition-all shadow-apple-product active:scale-98"
          >
            {isLoading ? (
              <span>Initializing Interview Agent...</span>
            ) : (
              <>
                <span>Start Interview</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
