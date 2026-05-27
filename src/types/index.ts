export type UserType = 'student' | 'jobseeker' | 'career_changer'

export interface User {
  id: string
  email: string
  nickname: string
  type: UserType | null
  created_at: string
}

export interface SurveyAnswer {
  id: string
  user_id: string
  question_key: string
  answer: string | string[]
  created_at: string
}

export interface CareerResult {
  id: string
  user_id: string
  career: string
  score: number
  reason: string[]
  created_at: string
}

export interface Mission {
  id: string
  user_id: string
  career_result_id: string
  title: string
  description: string
  period: 'today' | 'week' | 'month'
  estimated_time: string
  hint: string
  status: 'pending' | 'in_progress' | 'completed'
  day: number
  created_at: string
}

export interface MissionLog {
  id: string
  mission_id: string
  status: 'started' | 'completed' | 'skipped'
  created_at: string
}

export interface FeedbackLog {
  id: string
  mission_id: string
  interest_score: number   // 1~5
  difficulty_score: number // 1~5
  flow_state: boolean      // 시간 가는 줄 몰랐는지
  memo: string | null
  created_at: string
}

export interface Subscription {
  id: string
  user_id: string
  plan: 'free' | 'premium'
  status: 'active' | 'cancelled' | 'expired'
  expires_at: string | null
  created_at: string
}

// Survey Question types
export type QuestionType = 'single' | 'multi' | 'slider' | 'text'

export interface SurveyQuestion {
  id: string
  text: string
  type: QuestionType
  options?: string[]
  sliderMin?: string  // 슬라이더 양 끝 레이블
  sliderMax?: string
  userTypes: UserType[] | 'all'
  required: boolean
}

// API Response types
export interface CareerRecommendation {
  rank: number
  career: string
  score: number
  reason: string[]
}

export interface AnalysisResult {
  recommendations: CareerRecommendation[]
  user_type: UserType
}
