export type InterviewRole = 
  | "Software Engineer"
  | "ML Engineer"
  | "Data Scientist"
  | "Product Manager"
  | "Data Analyst";

export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";

export interface InterviewCreatePayload {
  candidate_name: string;
  role: InterviewRole;
  difficulty: DifficultyLevel;
  duration: number; // minutes
}

export interface Message {
  id: string;
  speaker: "ai" | "candidate";
  text: string;
  timestamp: string;
  audio_duration?: number;
}

export interface InterviewSession {
  id: string;
  candidate_name: string;
  role: InterviewRole;
  difficulty: DifficultyLevel;
  duration: number;
  status: "in_progress" | "completed" | "failed";
  started_at: string;
  ended_at?: string;
  messages: Message[];
}

export interface SkillScore {
  skill: string;
  score: number;
  evidence: string;
}

export interface InterviewEvaluation {
  id: string;
  interview_id: string;
  overall_score: number;
  technical_score: number;
  communication_score: number;
  problem_solving_score: number;
  role_fit_score: number;
  recommendation: "Strong Hire" | "Hire" | "Weak Hire" | "No Hire";
  summary: string;
  strengths: string[];
  weaknesses: string[];
  skill_scores: SkillScore[];
  interview_duration_formatted?: string;
  questions_asked?: number;
  candidate_speaking_pct?: number;
  ai_speaking_pct?: number;
  average_response_time_sec?: number;
}

export type AvatarState = "Idle" | "Listening" | "Thinking" | "Speaking";

export type MicState = "Start Speaking" | "Listening..." | "Processing..." | "AI Speaking...";

export interface WebSocketEvent {
  event: string;
  data: any;
}
