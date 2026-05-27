import { createClient } from '@/lib/supabase/server'
import { NextResponse, type NextRequest } from 'next/server'

interface FeedbackPayload {
  mission_id: string
  interest_score: number
  difficulty_score: number
  flow_state: boolean
  memo?: string
}

// activity_feedback 계산 (claude.md 핵심 원칙 4)
// 피드백 로그 기반으로 가중치 0.25에 들어가는 activity_feedback 점수 산출
function calcActivityFeedback(logs: { interest_score: number; difficulty_score: number; flow_state: boolean }[]): number {
  if (logs.length === 0) return 60
  const total = logs.reduce((sum, log) => {
    const interest = log.interest_score * 14   // max 70
    const flow = log.flow_state ? 20 : 0        // 몰입 보너스
    const difficulty = log.difficulty_score === 3 ? 10 : log.difficulty_score === 2 || log.difficulty_score === 4 ? 5 : 0
    return sum + interest + flow + difficulty
  }, 0)
  return Math.min(100, Math.round(total / logs.length))
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let payload: FeedbackPayload
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { mission_id, interest_score, difficulty_score, flow_state, memo } = payload

  if (!mission_id || !interest_score || !difficulty_score || flow_state === undefined) {
    return NextResponse.json({ error: 'Required fields missing' }, { status: 400 })
  }

  // 미션 소유권 확인 + career_result_id 조회
  const { data: mission } = await supabase
    .from('missions')
    .select('id, user_id, career_result_id')
    .eq('id', mission_id)
    .single()

  if (!mission || mission.user_id !== user.id) {
    return NextResponse.json({ error: 'Mission not found' }, { status: 404 })
  }

  // 피드백 저장
  const { error: feedbackError } = await supabase.from('feedback_logs').insert({
    mission_id,
    interest_score,
    difficulty_score,
    flow_state,
    memo: memo ?? null,
  })

  if (feedbackError) {
    console.error('[feedback] insert failed:', feedbackError.message)
    return NextResponse.json({ error: 'Failed to save feedback' }, { status: 500 })
  }

  // 미션 완료 처리
  await supabase.from('missions').update({ status: 'completed' }).eq('id', mission_id)

  // === AI 재분석: activity_feedback 반영 ===
  // 이 사용자의 모든 피드백 로그 조회
  const { data: allFeedback } = await supabase
    .from('feedback_logs')
    .select('interest_score, difficulty_score, flow_state, mission_id')
    .in(
      'mission_id',
      (await supabase.from('missions').select('id').eq('user_id', user.id)).data?.map((m) => m.id) ?? []
    )

  const activityFeedback = calcActivityFeedback(allFeedback ?? [])

  // career_result 점수 재계산 (activity_feedback 반영)
  const { data: careerResult } = await supabase
    .from('career_results')
    .select('id, score, career')
    .eq('id', mission.career_result_id)
    .single()

  if (careerResult) {
    // 기존 점수에서 activity_feedback(0.25)만 갱신
    const baseScore = careerResult.score * (1 - 0.25)
    const updatedScore = Math.min(99, Math.max(40, Math.round(baseScore + activityFeedback * 0.25)))
    const delta = updatedScore - careerResult.score

    await supabase
      .from('career_results')
      .update({ score: updatedScore })
      .eq('id', careerResult.id)

    // AI 코멘트 생성
    const aiComment = generateAiComment(interest_score, flow_state, delta, careerResult.career)

    // 다음 미션 조회
    const { data: nextMission } = await supabase
      .from('missions')
      .select('id, title, period, day')
      .eq('career_result_id', mission.career_result_id)
      .neq('status', 'completed')
      .order('day', { ascending: true })
      .limit(1)
      .single()

    return NextResponse.json({
      success: true,
      reanalysis: {
        career: careerResult.career,
        previous_score: careerResult.score,
        updated_score: updatedScore,
        score_delta: delta,
        ai_comment: aiComment,
        next_mission: nextMission ?? null,
        career_result_id: mission.career_result_id,
      },
    })
  }

  return NextResponse.json({ success: true })
}

function generateAiComment(
  interestScore: number,
  flowState: boolean,
  delta: number,
  career: string
): string {
  if (flowState && interestScore >= 4) {
    return `시간 가는 줄 모르셨군요! ${career} 적성에 잘 맞는 것 같아요. 계속해봐요 🔥`
  }
  if (interestScore >= 4) {
    return `흥미를 느끼고 계시네요. 조금 더 해보면 확신이 생길 거예요.`
  }
  if (interestScore <= 2) {
    return `이 미션이 재미없으셨나요? 괜찮아요, 다음 미션은 다를 수 있어요.`
  }
  if (delta > 0) {
    return `행동 데이터가 쌓이면서 적합도가 올라가고 있어요. 꾸준히 해봐요! 📈`
  }
  return `데이터가 쌓이고 있어요. 미션을 계속 수행하면 더 정확해져요.`
}
