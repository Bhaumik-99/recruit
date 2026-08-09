import React, { useState } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Send, PhoneOff, Keyboard } from 'lucide-react';
import { AvatarState } from '../types';

interface VoiceControlsProps {
  avatarState: AvatarState;
  isRecording: boolean;
  isMuted: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onToggleMute: () => void;
  onSendText: (text: string) => void;
  onEndInterview: () => void;
}

export const VoiceControls: React.FC<VoiceControlsProps> = ({
  avatarState,
  isRecording,
  isMuted,
  onStartRecording,
  onStopRecording,
  onToggleMute,
  onSendText,
  onEndInterview
}) => {
  const [showTextInput, setShowTextInput] = useState(false);
  const [textValue, setTextValue] = useState('');

  const handleMicClick = () => {
    if (isRecording) {
      onStopRecording();
    } else {
      onStartRecording();
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (textValue.trim()) {
      onSendText(textValue);
      setTextValue('');
    }
  };

  // Compute primary button label & state
  let buttonLabel = 'Start Speaking';
  let buttonClass = 'bg-apple-blue hover:bg-apple-blue-focus text-white';

  if (isRecording) {
    buttonLabel = 'Listening... (Click to Finish)';
    buttonClass = 'bg-emerald-600 hover:bg-emerald-500 text-white animate-pulse';
  } else if (avatarState === 'Thinking') {
    buttonLabel = 'Processing...';
    buttonClass = 'bg-purple-600/80 text-white cursor-wait opacity-80';
  } else if (avatarState === 'Speaking') {
    buttonLabel = 'AI Speaking...';
    buttonClass = 'bg-sky-600/80 text-white cursor-wait opacity-90';
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-2xl mx-auto">
      {/* Keyboard Input Fallback Bar */}
      {showTextInput && (
        <form onSubmit={handleTextSubmit} className="flex gap-2 w-full">
          <input
            type="text"
            value={textValue}
            onChange={(e) => setTextValue(e.target.value)}
            placeholder="Type your technical response..."
            className="flex-1 px-4 py-3 rounded-apple-pill bg-apple-tile-dark border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-apple-blue text-sm"
          />
          <button
            type="submit"
            disabled={!textValue.trim()}
            className="px-6 py-3 rounded-apple-pill bg-apple-blue text-white font-medium hover:bg-apple-blue-focus disabled:opacity-50 text-sm transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      )}

      <div className="flex items-center gap-4 flex-wrap justify-center">
        {/* Toggle Mute */}
        <button
          onClick={onToggleMute}
          title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          className={`p-3.5 rounded-full border transition-all ${
            isMuted
              ? 'bg-rose-500/20 border-rose-500 text-rose-400'
              : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
          }`}
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>

        {/* Primary Microphone CTA Button */}
        <button
          onClick={handleMicClick}
          disabled={avatarState === 'Thinking' || avatarState === 'Speaking'}
          className={`flex items-center gap-3 px-8 py-4 rounded-apple-pill font-medium text-base shadow-apple-card transition-all transform active:scale-95 ${buttonClass}`}
        >
          {isRecording ? (
            <Mic className="w-6 h-6 animate-bounce" />
          ) : (
            <Mic className="w-6 h-6" />
          )}
          <span>{buttonLabel}</span>
        </button>

        {/* Keyboard Input Toggle */}
        <button
          onClick={() => setShowTextInput(!showTextInput)}
          title="Toggle Text Input"
          className={`p-3.5 rounded-full border transition-all ${
            showTextInput
              ? 'bg-apple-blue/20 border-apple-blue text-apple-blue-dark'
              : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
          }`}
        >
          <Keyboard className="w-5 h-5" />
        </button>

        {/* End Interview */}
        <button
          onClick={onEndInterview}
          className="flex items-center gap-2 px-5 py-3.5 rounded-apple-pill bg-rose-900/40 border border-rose-500/40 text-rose-300 hover:bg-rose-900/70 hover:text-white transition-all text-sm font-medium"
        >
          <PhoneOff className="w-4 h-4" />
          <span>End Interview</span>
        </button>
      </div>
    </div>
  );
};
