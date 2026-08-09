import axios from 'axios';
import { 
  InterviewCreatePayload, 
  InterviewSession, 
  InterviewEvaluation,
  Message 
} from '../types';

const API_BASE = '/api';

export const api = {
  createInterview: async (payload: InterviewCreatePayload): Promise<InterviewSession> => {
    const res = await axios.post(`${API_BASE}/interviews`, payload);
    return res.data;
  },

  getInterview: async (id: string): Promise<InterviewSession> => {
    const res = await axios.get(`${API_BASE}/interviews/${id}`);
    return res.data;
  },

  sendTextMessage: async (id: string, text: string): Promise<{
    candidate_message: Message;
    ai_message: Message;
    audio_base64: string;
    should_continue: boolean;
  }> => {
    const res = await axios.post(`${API_BASE}/interviews/${id}/message`, { text });
    return res.data;
  },

  sendAudioBlob: async (id: string, blob: Blob): Promise<{
    candidate_message: Message;
    ai_message: Message;
    audio_base64: string;
    should_continue: boolean;
    transcribed_text: string;
  }> => {
    const formData = new FormData();
    formData.append('file', blob, 'recording.wav');
    const res = await axios.post(`${API_BASE}/interviews/${id}/audio`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  completeInterview: async (id: string): Promise<{ status: string; interview_id: string }> => {
    const res = await axios.post(`${API_BASE}/interviews/${id}/complete`);
    return res.data;
  },

  getInterviewResults: async (id: string): Promise<InterviewEvaluation> => {
    const res = await axios.get(`${API_BASE}/interviews/${id}/results`);
    return res.data;
  }
};
