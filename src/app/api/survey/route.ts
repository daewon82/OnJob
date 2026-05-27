import { createClient } from '@/lib/supabase/server'
import { NextResponse, type NextRequest } from 'next/server'

interface SurveyPayload {
  user_type: string
  answers: { question_key: string; answer: string | string[] }[]
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let payload: SurveyPayload
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { answers } = payload
  if (!Array.isArray(answers) || answers.length === 0) {
    return NextResponse.json({ error: 'answers is required' }, { status: 400 })
  }

  // 기존 설문 답변 삭제 (재진단 시)
  await supabase.from('survey_answers').delete().eq('user_id', user.id)

  // 새 답변 저장
  const rows = answers.map(({ question_key, answer }) => ({
    user_id: user.id,
    question_key,
    answer,
  }))

  const { error } = await supabase.from('survey_answers').insert(rows)
  if (error) {
    console.error('[survey] insert failed:', error.message)
    return NextResponse.json({ error: 'Failed to save answers' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
