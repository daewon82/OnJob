import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { MissionCheckClient } from './mission-check-client'

interface Props {
  params: Promise<{ id: string }>
}

export default async function MissionCheckPage({ params }: Props) {
  const { id } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: mission } = await supabase
    .from('missions')
    .select('*, career_results(career, score, id)')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!mission) redirect('/results')

  // Supabase join 결과 정규화 (배열 또는 객체 모두 처리)
  const careerResultRaw = mission.career_results
  const careerResult = Array.isArray(careerResultRaw) ? careerResultRaw[0] : careerResultRaw

  return (
    <MissionCheckClient
      mission={{
        id: mission.id,
        title: mission.title,
        description: mission.description,
        estimated_time: mission.estimated_time,
        hint: mission.hint,
        period: mission.period,
        day: mission.day,
        career_results: {
          id: careerResult?.id ?? '',
          career: careerResult?.career ?? '',
          score: careerResult?.score ?? 0,
        },
      }}
    />
  )
}
