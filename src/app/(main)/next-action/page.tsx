import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getUserPlan } from '@/lib/subscription'
import { NextActionClient } from './next-action-client'

interface Props {
  searchParams: Promise<{
    career_result_id?: string
    prev_score?: string
    new_score?: string
    delta?: string
    comment?: string
    next_mission_id?: string
    next_mission_title?: string
    next_mission_day?: string
  }>
}

export default async function NextActionPage({ searchParams }: Props) {
  const params = await searchParams

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  if (!params.career_result_id) redirect('/results')

  const [
    { data: careerResult },
    plan,
  ] = await Promise.all([
    supabase
      .from('career_results')
      .select('career, score')
      .eq('id', params.career_result_id)
      .single(),
    getUserPlan(user.id, supabase),
  ])

  if (!careerResult) redirect('/results')

  return (
    <NextActionClient
      career={careerResult.career}
      careerResultId={params.career_result_id}
      prevScore={Number(params.prev_score ?? careerResult.score)}
      newScore={Number(params.new_score ?? careerResult.score)}
      delta={Number(params.delta ?? 0)}
      aiComment={params.comment ?? ''}
      nextMissionId={params.next_mission_id ?? ''}
      nextMissionTitle={params.next_mission_title ?? ''}
      nextMissionDay={Number(params.next_mission_day ?? 0)}
      plan={plan}
    />
  )
}
