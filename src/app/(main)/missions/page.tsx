import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { MissionsClient } from './missions-client'

interface Props {
  searchParams: Promise<{ career_result_id?: string }>
}

export default async function MissionsPage({ searchParams }: Props) {
  const { career_result_id } = await searchParams

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  if (!career_result_id) redirect('/results')

  // career 정보 조회
  const { data: careerResult } = await supabase
    .from('career_results')
    .select('id, career, score, rank')
    .eq('id', career_result_id)
    .eq('user_id', user.id)
    .single()

  if (!careerResult) redirect('/results')

  // 미션 조회
  const { data: missions } = await supabase
    .from('missions')
    .select('*')
    .eq('career_result_id', career_result_id)
    .eq('user_id', user.id)
    .order('day', { ascending: true })

  // subscription 조회
  const { data: sub } = await supabase
    .from('subscriptions')
    .select('plan')
    .eq('user_id', user.id)
    .single()

  const plan = sub?.plan === 'premium' ? 'premium' : 'free'

  const todayMissions = missions?.filter((m) => m.period === 'today') ?? []
  const weekMissions = missions?.filter((m) => m.period === 'week') ?? []
  const monthMissions = missions?.filter((m) => m.period === 'month') ?? []

  return (
    <MissionsClient
      careerResult={careerResult}
      todayMissions={todayMissions}
      weekMissions={weekMissions}
      monthMissions={monthMissions}
      plan={plan}
    />
  )
}
