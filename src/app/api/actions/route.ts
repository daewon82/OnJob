import { createClient } from '@/lib/supabase/server'
import { getMissionTemplates } from '@/lib/mission-templates'
import { getUserPlan } from '@/lib/subscription'
import { NextResponse, type NextRequest } from 'next/server'

// GET /api/actions?career_result_id=xxx
export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const careerResultId = request.nextUrl.searchParams.get('career_result_id')
  if (!careerResultId) return NextResponse.json({ error: 'career_result_id required' }, { status: 400 })

  const plan = await getUserPlan(user.id, supabase)

  const { data: missions, error } = await supabase
    .from('missions')
    .select('*')
    .eq('user_id', user.id)
    .eq('career_result_id', careerResultId)
    .order('day', { ascending: true })

  if (error) return NextResponse.json({ error: 'Failed to fetch missions' }, { status: 500 })

  // 무료: today 미션 1개만, 나머지는 locked 표시
  if (plan === 'free') {
    const todayMissions = missions?.filter((m) => m.period === 'today') ?? []
    const weekMissions = missions?.filter((m) => m.period === 'week') ?? []
    const monthMissions = missions?.filter((m) => m.period === 'month') ?? []

    return NextResponse.json({
      plan,
      today: todayMissions.slice(0, 1),
      week_locked: weekMissions.map((m) => ({ id: m.id, title: m.title, period: m.period, locked: true })),
      month_locked: monthMissions.map((m) => ({ id: m.id, title: m.title, period: m.period, locked: true })),
    })
  }

  return NextResponse.json({
    plan,
    today: missions?.filter((m) => m.period === 'today') ?? [],
    week: missions?.filter((m) => m.period === 'week') ?? [],
    month: missions?.filter((m) => m.period === 'month') ?? [],
  })
}

// POST /api/actions — 특정 career_result에 대한 미션 생성
export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { career_result_id } = await request.json()
  if (!career_result_id) return NextResponse.json({ error: 'career_result_id required' }, { status: 400 })

  // 이미 생성된 미션 확인
  const { data: existing } = await supabase
    .from('missions')
    .select('id')
    .eq('career_result_id', career_result_id)
    .limit(1)

  if (existing && existing.length > 0) {
    return NextResponse.json({ success: true, message: 'missions already exist' })
  }

  // career 이름 조회
  const { data: careerResult } = await supabase
    .from('career_results')
    .select('career')
    .eq('id', career_result_id)
    .eq('user_id', user.id)
    .single()

  if (!careerResult) return NextResponse.json({ error: 'Career result not found' }, { status: 404 })

  // 템플릿에서 미션 생성
  const templates = getMissionTemplates(careerResult.career)
  const missions = templates.map((t) => ({
    user_id: user.id,
    career_result_id,
    title: t.title,
    description: t.description,
    period: t.period,
    estimated_time: t.estimated_time,
    hint: t.hint,
    day: t.day,
    status: 'pending',
  }))

  const { error } = await supabase.from('missions').insert(missions)
  if (error) {
    console.error('[actions] insert failed:', error.message)
    return NextResponse.json({ error: 'Failed to create missions' }, { status: 500 })
  }

  return NextResponse.json({ success: true, count: missions.length })
}
