import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useWebSocket } from './useWebSocket';
import { InterviewSession, AvatarState, Message } from '../types';

export function useInterview(sessionId: string | undefined) {
  const navigate = useNavigate();
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [avatarState, setAvatarState] = useState<AvatarState>('Idle');
  const [isRecording, setIsRecording] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [timeLeftSec, setTimeLeftSec] = useState<number>(600);
  const [statusMessage, setStatusMessage] = useState<string>('Ready');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  const { isConnected, lastEvent, sendEvent } = useWebSocket(sessionId);

  // 1. Fetch initial interview session
  useEffect(() => {
    if (!sessionId) return;
    api.getInterview(sessionId)
      .then((data) => {
        setSession(data);
        setMessages(data.messages || []);
        setTimeLeftSec(data.duration * 60);
      })
      .catch((err) => {
        console.error('Failed to load session:', err);
        setErrorMessage('Failed to load interview session. Ensure backend is running.');
      });
  }, [sessionId]);

  // End interview session — memoized so timer effect always has the latest reference
  const handleEndInterview = useCallback(async () => {
    if (!sessionId) return;
    try {
      await api.completeInterview(sessionId);
    } catch (err) {
      console.error('Complete interview error:', err);
    }
    navigate(`/interview/${sessionId}/results`);
  }, [sessionId, navigate]);

  // 2. Timer countdown
  useEffect(() => {
    if (!session || session.status === 'completed') return;

    const timer = setInterval(() => {
      setTimeLeftSec((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleEndInterview();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [session, handleEndInterview]);

  // 3. React to WebSocket real-time events
  useEffect(() => {
    if (!lastEvent) return;

    const { event, data } = lastEvent;

    switch (event) {
      case 'audio.processing':
        setAvatarState('Thinking');
        setStatusMessage('Processing audio...');
        break;

      case 'transcription.completed':
        setStatusMessage(`Transcribed: "${data.text.slice(0, 40)}..."`);
        if (data.text) {
          setMessages((prev) => [
            ...prev,
            {
              id: String(Date.now()),
              speaker: 'candidate',
              text: data.text,
              timestamp: new Date().toISOString()
            }
          ]);
        }
        break;

      case 'agent.thinking':
        setAvatarState('Thinking');
        setStatusMessage('AI Recruiter is formulation next question...');
        break;

      case 'agent.response':
        if (data.text) {
          setMessages((prev) => [
            ...prev,
            {
              id: String(Date.now() + 1),
              speaker: 'ai',
              text: data.text,
              timestamp: new Date().toISOString()
            }
          ]);
        }
        break;

      case 'tts.started':
        setAvatarState('Speaking');
        setStatusMessage('AI Speaking...');
        break;

      case 'tts.completed':
        if (data.audio_b64) {
          playAudioFromBase64(data.audio_b64);
        } else {
          setAvatarState('Idle');
          setStatusMessage('Your turn to speak');
        }
        break;

      case 'interview.completed':
        handleEndInterview();
        break;

      case 'error':
        setErrorMessage(data.message || 'AI service unavailable. Make sure Ollama is running.');
        setAvatarState('Idle');
        setStatusMessage('Error encountered');
        break;
    }
  }, [lastEvent]);

  // Helper to play base64 audio and sync avatar state
  const playAudioFromBase64 = (b64Data: string) => {
    try {
      if (isMuted) {
        setAvatarState('Idle');
        setStatusMessage('Your turn to speak');
        return;
      }

      setAvatarState('Speaking');
      setStatusMessage('AI Speaking...');

      const audioSrc = `data:audio/wav;base64,${b64Data}`;
      if (!audioPlayerRef.current) {
        audioPlayerRef.current = new Audio();
      }

      audioPlayerRef.current.src = audioSrc;
      audioPlayerRef.current.onended = () => {
        setAvatarState('Idle');
        setStatusMessage('Your turn to speak');
      };
      audioPlayerRef.current.onerror = () => {
        setAvatarState('Idle');
        setStatusMessage('Your turn to speak');
      };
      audioPlayerRef.current.play().catch((err) => {
        console.warn('Audio play error (user gesture requirement):', err);
        setAvatarState('Idle');
        setStatusMessage('Your turn to speak');
      });
    } catch (err) {
      console.error('Audio playback exception:', err);
      setAvatarState('Idle');
      setStatusMessage('Your turn to speak');
    }
  };

  // Start microphone recording
  const startRecording = async () => {
    setErrorMessage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        setIsRecording(false);
        setAvatarState('Thinking');
        setStatusMessage('Processing your answer...');

        // Convert blob to Base64 and send via WS or REST
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Data = (reader.result as string).split(',')[1];
          if (isConnected) {
            sendEvent('candidate.audio_blob', { audio_b64: base64Data });
          } else {
            // Fallback REST API
            try {
              if (!sessionId) return;
              const res = await api.sendAudioBlob(sessionId, audioBlob);
              if (res.transcribed_text) {
                setMessages((prev) => [
                  ...prev,
                  { id: String(Date.now()), speaker: 'candidate', text: res.transcribed_text, timestamp: new Date().toISOString() },
                  { id: String(Date.now() + 1), speaker: 'ai', text: res.ai_message.text, timestamp: new Date().toISOString() }
                ]);
              }
              if (res.audio_base64) {
                playAudioFromBase64(res.audio_base64);
              }
            } catch (err: any) {
              setErrorMessage(err?.response?.data?.detail || 'Audio processing failed');
              setAvatarState('Idle');
            }
          }
        };

        // Stop tracks
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setAvatarState('Listening');
      setStatusMessage('Listening to candidate speech...');
    } catch (err: any) {
      console.error('Microphone error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setErrorMessage('Microphone permission denied. Please enable microphone access in browser settings.');
      } else {
        setErrorMessage('No microphone available or audio device error.');
      }
      setAvatarState('Idle');
    }
  };

  // Stop microphone recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  // Send candidate text directly (keyboard / accessibility mode)
  const sendTextMessage = async (text: string) => {
    if (!text.trim() || !sessionId) return;
    setErrorMessage(null);

    const tempCandMsg: Message = {
      id: String(Date.now()),
      speaker: 'candidate',
      text: text.trim(),
      timestamp: new Date().toISOString()
    };
    setMessages((prev) => [...prev, tempCandMsg]);
    setAvatarState('Thinking');
    setStatusMessage('AI Recruiter thinking...');

    if (isConnected) {
      sendEvent('candidate.text_message', { text: text.trim() });
    } else {
      try {
        const res = await api.sendTextMessage(sessionId, text.trim());
        setMessages((prev) => [
          ...prev,
          { id: String(Date.now() + 1), speaker: 'ai', text: res.ai_message.text, timestamp: new Date().toISOString() }
        ]);
        if (res.audio_base64) {
          playAudioFromBase64(res.audio_base64);
        } else {
          setAvatarState('Idle');
          setStatusMessage('Your turn to speak');
        }

        if (!res.should_continue) {
          handleEndInterview();
        }
      } catch (err: any) {
        setErrorMessage(err?.response?.data?.detail || 'Failed to send text message.');
        setAvatarState('Idle');
      }
    }
  };

  // Format MM:SS timer string
  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return {
    session,
    messages,
    avatarState,
    isRecording,
    isMuted,
    setIsMuted,
    timerFormatted: formatTimer(timeLeftSec),
    statusMessage,
    errorMessage,
    startRecording,
    stopRecording,
    sendTextMessage,
    handleEndInterview
  };
}
