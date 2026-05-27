import type { SupabaseClient } from '@supabase/supabase-js'

export type Plan = 'free' | 'premium'

export async function getUserPlan(
  userId: string,
  supabase: SupabaseClient
): Promise<Plan> {
  const { data } = await supabase
    .from('subscriptions')
    .select('plan, status')
    .eq('user_id', userId)
    .single()

  if (data?.plan === 'premium' && data?.status === 'active') {
    return 'premium'
  }
  return 'free'
}

export function isPremium(plan: Plan): boolean {
  return plan === 'premium'
}
