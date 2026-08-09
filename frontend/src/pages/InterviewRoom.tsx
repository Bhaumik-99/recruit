import React from 'react';
import { useParams } from 'react-router-dom';
import { useInterview } from '../hooks/useInterview';
import { InterviewerAvatar } from '../components/InterviewerAvatar';
import { Transcript } from '../components/Transcript';
import { VoiceControls } from '../components/VoiceControls';
import { Clock, ShieldAlert, Sparkles } from 'lucide-react';

export const InterviewRoom: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();

  const {
    session,
    messages,
    avatarState,
    isRecording,
    isMuted,
    setIsMuted,
    timerFormatted,
    statusMessage,
    errorMessage,
    startRecording,
    stopRecording,
    sendTextMessage,
    handleEndInterview
  } = useInterview(sessionId);

  return (
    <div className="min-h-screen bg-apple-black text-white flex flex-col font-sf">
      {/* Room Header */}
      <header className="h-16 bg-apple-tile-dark/80 border-b border-white/10 px-6 flex items-center justify-between sticky top-0 z-40 backdrop-blur-lg">
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-apple-blue-dark" />
          <div>
            <h1 className="text-sm font-semibold text-white tracking-tight">AI Interview</h1>
            <p className="text-xs text-gray-400 font-normal">{session?.role || 'Software Engineer'}</p>
          </div>
        </div>

        {/* Live Timer Countdown */}
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-apple-pill bg-black/50 border border-white/10 font-mono text-sm text-apple-blue-dark font-medium">
          <Clock className="w-4 h-4 text-apple-blue-dark" />
          <span>{timerFormatted}</span>
        </div>
      </header>

      {/* Main Interview Body */}
      <main className="flex-1 p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-7xl mx-auto w-full">
        {/* Left Column: AI Avatar & Voice Status */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6 bg-apple-tile-dark/40 rounded-apple-lg border border-white/10 p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-gray-400 border-b border-white/10 pb-2">
              <span>Candidate: <strong className="text-white font-medium">{session?.candidate_name}</strong></span>
              <span>Difficulty: <strong className="text-white font-medium">{session?.difficulty}</strong></span>
            </div>

            {/* AI Avatar */}
            <InterviewerAvatar state={avatarState} />

            <div className="text-center text-xs text-gray-400 font-mono bg-black/40 py-2 px-4 rounded-apple-pill border border-white/5">
              {statusMessage}
            </div>
          </div>

          {/* Friendly Error Alert Banner */}
          {errorMessage && (
            <div className="p-4 rounded-apple-md bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs flex items-start gap-3 shadow-lg">
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-rose-300 mb-0.5">Notice</p>
                <p className="leading-relaxed">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Controls */}
          <VoiceControls
            avatarState={avatarState}
            isRecording={isRecording}
            isMuted={isMuted}
            onStartRecording={startRecording}
            onStopRecording={stopRecording}
            onToggleMute={() => setIsMuted(!isMuted)}
            onSendText={sendTextMessage}
            onEndInterview={handleEndInterview}
          />
        </div>

        {/* Right Column: Live Transcript Feed */}
        <div className="lg:col-span-7 flex flex-col h-[600px] lg:h-auto">
          <Transcript messages={messages} />
        </div>
      </main>
    </div>
  );
};
