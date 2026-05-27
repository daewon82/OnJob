import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { FeedbackClient } from './feedback-client'

interface Props {
  params: Promise<{ id: string }>
}

export default async function FeedbackPage({ params }: Props) {
  const { id } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: mission } = await supabase
    .from('missions')
    .select('id, title, career_results(career, id)')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!mission) redirect('/results')

  // Supabase join 결과 정규화
  const careerResultRaw = mission.career_results
  const careerResult = Array.isArray(careerResultRaw) ? careerResultRaw[0] : careerResultRaw

  return (
    <FeedbackClient
      mission={{
        id: mission.id,
        title: mission.title,
        career_results: {
          id: careerResult?.id ?? '',
          career: careerResult?.career ?? '',
        },
      }}
    />
  )
}
