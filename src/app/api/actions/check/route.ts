import { createClient } from '@/lib/supabase/server'
import { NextResponse, type NextRequest } from 'next/server'

// POST /api/actions/check — 미션 시작/완료 상태 업데이트
export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { mission_id, status } = await request.json()

  if (!mission_id || !status) {
    return NextResponse.json({ error: 'mission_id and status required' }, { status: 400 })
  }

  if (!['started', 'completed', 'skipped'].includes(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
  }

  // 미션 소유권 확인
  const { data: mission } = await supabase
    .from('missions')
    .select('id, user_id')
    .eq('id', mission_id)
    .single()

  if (!mission || mission.user_id !== user.id) {
    return NextResponse.json({ error: 'Mission not found' }, { status: 404 })
  }

  // mission_logs에 기록
  await supabase.from('mission_logs').insert({
    mission_id,
    status,
  })

  // missions 테이블 status 업데이트
  if (status === 'completed') {
    await supabase
      .from('missions')
      .update({ status: 'completed' })
      .eq('id', mission_id)
  } else if (status === 'started') {
    await supabase
      .from('missions')
      .update({ status: 'in_progress' })
      .eq('id', mission_id)
  }

  return NextResponse.json({ success: true })
}
