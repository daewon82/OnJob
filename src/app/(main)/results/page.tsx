import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getUserPlan } from '@/lib/subscription'
import { ResultsClient } from './results-client'

export default async function ResultsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [
    { data: results },
    { data: profile },
    plan,
  ] = await Promise.all([
    supabase
      .from('career_results')
      .select('*')
      .eq('user_id', user.id)
      .order('rank', { ascending: true }),
    supabase.from('users').select('nickname, type').eq('id', user.id).single(),
    getUserPlan(user.id, supabase),
  ])

  if (!results || results.length === 0) redirect('/analyzing')

  return (
    <ResultsClient
      results={results}
      nickname={profile?.nickname ?? ''}
      plan={plan}
    />
  )
}
