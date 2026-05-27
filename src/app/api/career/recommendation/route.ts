import { createClient } from '@/lib/supabase/server'
import { getOpenAIClient, isOpenAIEnabled } from '@/lib/openai'
import { NextResponse } from 'next/server'
import type { UserType } from '@/types'

// 직업 적합도 공식 (claude.md 핵심 원칙 4)
// career_score = (interest × 0.35) + (skill × 0.25) + (personality × 0.15) + (activity_feedback × 0.25)

interface AnswerMap {
  [key: string]: string | string[] | number
}

interface CareerRecommendation {
  career: string
  score: number
  reason: string[]
  rank: number
}

// ─────────────────────────────────────────
// OpenAI 기반 추천 (실제 AI 분석)
// ─────────────────────────────────────────
async function getAIRecommendations(
  answers: AnswerMap,
  userType: UserType,
  careers: string[]
): Promise<CareerRecommendation[]> {
  const openai = getOpenAIClient()

  const prompt = `당신은 커리어 적성 분석 전문가입니다.
사용자의 설문 답변을 분석해서 직업 적합도를 평가해주세요.

## 사용자 유형
${userType === 'student' ? '학생' : userType === 'jobseeker' ? '취준생' : '이직 준비자'}

## 설문 답변
${Object.entries(answers)
  .map(([k, v]) => `- ${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
  .join('\n')}

## 평가할 직업 목록
${careers.join(', ')}

## 점수 계산 공식
career_score = (흥미 × 0.35) + (능력/스킬 × 0.25) + (성격 × 0.15) + (행동 가능성 × 0.25)

## 출력 형식 (JSON만, 다른 텍스트 없이)
{
  "recommendations": [
    {
      "career": "직업명",
      "score": 숫자(40~99),
      "reason": ["이유1", "이유2", "이유3"]
    }
  ]
}

규칙:
- 가장 적합한 직업 TOP 3만 반환
- score는 40~99 사이 정수
- reason은 각 3개, 15자 이내 한국어로 구체적으로
- 사용자 답변에 기반한 근거 있는 분석
- 반드시 유효한 JSON만 반환`

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
    response_format: { type: 'json_object' },
  })

  const content = response.choices[0].message.content ?? '{}'
  const parsed = JSON.parse(content) as { recommendations: Array<{ career: string; score: number; reason: string[] }> }

  return parsed.recommendations.slice(0, 3).map((item, i) => ({
    ...item,
    rank: i + 1,
    score: Math.min(99, Math.max(40, Math.round(item.score))),
  }))
}

// ─────────────────────────────────────────
// 폴백: 키워드 매칭 기반 점수 계산
// ─────────────────────────────────────────
function calcScore(answers: AnswerMap, career: string): number {
  const interestFields = (answers.interest_fields as string[]) ?? []
  const likedActivities = (answers.liked_activities as string) ?? ''
  const dislikedActivities = (answers.disliked_activities as string) ?? ''
  const personality = (answers.personality as number) ?? 3

  const CAREER_PROFILES: Record<
    string,
    { fields: string[]; activities: string[]; personalityBias: 'intro' | 'extro' | 'both' }
  > = {
    'UX 디자이너': {
      fields: ['디자인/예술', 'IT/기술'],
      activities: ['아이디어 내고 기획하기', '혼자 집중해서 만들기'],
      personalityBias: 'intro',
    },
    '서비스 기획자': {
      fields: ['IT/기술', '경영/비즈니스', '미디어/콘텐츠'],
      activities: ['아이디어 내고 기획하기', '사람들과 대화하고 협력하기'],
      personalityBias: 'both',
    },
    '데이터 분석가': {
      fields: ['IT/기술', '과학/연구', '금융/경제'],
      activities: ['데이터 분석하고 정리하기', '문제를 찾고 해결하기'],
      personalityBias: 'intro',
    },
    '프론트엔드 개발자': {
      fields: ['IT/기술'],
      activities: ['혼자 집중해서 만들기', '문제를 찾고 해결하기'],
      personalityBias: 'intro',
    },
    '마케터': {
      fields: ['미디어/콘텐츠', '경영/비즈니스'],
      activities: ['아이디어 내고 기획하기', '사람들과 대화하고 협력하기'],
      personalityBias: 'extro',
    },
    '교육자/강사': {
      fields: ['교육'],
      activities: ['가르치고 설명하기', '사람들과 대화하고 협력하기'],
      personalityBias: 'extro',
    },
  }

  const profile = CAREER_PROFILES[career]
  if (!profile) return 50

  const fieldMatches = interestFields.filter((f) => profile.fields.includes(f)).length
  const interest = Math.min(100, (fieldMatches / profile.fields.length) * 100)
  const skill = profile.activities.includes(likedActivities) ? 80 : 40
  const personalityScore =
    profile.personalityBias === 'both'
      ? 75
      : profile.personalityBias === 'intro'
      ? (6 - personality) * 20
      : personality * 20
  const dislikePenalty = profile.activities.includes(dislikedActivities) ? -15 : 0

  const raw =
    interest * 0.35 +
    skill * 0.25 +
    personalityScore * 0.15 +
    60 * 0.25 +
    dislikePenalty

  return Math.min(99, Math.max(40, Math.round(raw)))
}

function generateReasons(career: string, answers: AnswerMap): string[] {
  const liked = answers.liked_activities as string
  const fields = (answers.interest_fields as string[]) ?? []
  const personality = (answers.personality as number) ?? 3

  const reasons: string[] = []
  if (liked) reasons.push(`"${liked}" 활동 성향`)
  if (fields.length > 0) reasons.push(`${fields[0]} 분야 관심`)
  reasons.push(
    personality <= 2
      ? '집중력 높은 내향적 성향'
      : personality >= 4
      ? '협업 능력이 좋은 외향적 성향'
      : '균형 잡힌 업무 스타일'
  )
  return reasons.slice(0, 3)
}

function getFallbackRecommendations(
  answers: AnswerMap,
  careers: string[]
): CareerRecommendation[] {
  return careers
    .map((career) => ({
      career,
      score: calcScore(answers, career),
      reason: generateReasons(career, answers),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item, i) => ({ ...item, rank: i + 1 }))
}

// ─────────────────────────────────────────
// POST /api/career/recommendation
// ─────────────────────────────────────────
export async function POST() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // 설문 답변 조회
  const { data: rawAnswers } = await supabase
    .from('survey_answers')
    .select('question_key, answer')
    .eq('user_id', user.id)

  if (!rawAnswers || rawAnswers.length === 0) {
    return NextResponse.json({ error: 'No survey answers found' }, { status: 400 })
  }

  const answers: AnswerMap = {}
  rawAnswers.forEach(({ question_key, answer }) => {
    answers[question_key] = answer
  })

  // 사용자 유형 조회
  const { data: profile } = await supabase
    .from('users')
    .select('type')
    .eq('id', user.id)
    .single()

  const userType = (profile?.type ?? 'student') as UserType

  const CAREERS_BY_TYPE: Record<UserType, string[]> = {
    student: ['UX 디자이너', '데이터 분석가', '교육자/강사', '서비스 기획자', '마케터', '프론트엔드 개발자'],
    jobseeker: ['UX 디자이너', '프론트엔드 개발자', '데이터 분석가', '서비스 기획자', '마케터', '교육자/강사'],
    career_changer: ['서비스 기획자', 'UX 디자이너', '마케터', '데이터 분석가', '프론트엔드 개발자', '교육자/강사'],
  }

  const careers = CAREERS_BY_TYPE[userType]

  // AI 또는 폴백으로 추천 생성
  let ranked: CareerRecommendation[]

  if (isOpenAIEnabled()) {
    try {
      ranked = await getAIRecommendations(answers, userType, careers)
      console.log('[recommendation] OpenAI 분석 완료')
    } catch (err) {
      console.error('[recommendation] OpenAI 실패, 폴백 사용:', err)
      ranked = getFallbackRecommendations(answers, careers)
    }
  } else {
    console.log('[recommendation] OPENAI_API_KEY 없음, 키워드 매칭 사용')
    ranked = getFallbackRecommendations(answers, careers)
  }

  // 기존 결과 삭제 후 새로 저장
  await supabase.from('career_results').delete().eq('user_id', user.id)

  const { error } = await supabase.from('career_results').insert(
    ranked.map(({ career, score, reason, rank }) => ({
      user_id: user.id,
      career,
      score,
      reason,
      rank,
    }))
  )

  if (error) {
    console.error('[recommendation] insert failed:', error.message)
    return NextResponse.json({ error: 'Failed to save results' }, { status: 500 })
  }

  return NextResponse.json({ recommendations: ranked })
}
