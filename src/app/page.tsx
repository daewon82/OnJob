import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function RootPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // 유형 미설정 → 온보딩으로
  const { data: profile } = await supabase
    .from('users')
    .select('type')
    .eq('id', user.id)
    .single()

  if (!profile?.type) redirect('/type-select')

  // 유형 설정된 사용자 → 미션 홈으로 (Sprint 2에서 구현)
  redirect('/type-select')
}
