'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, AlertCircle, BookOpen, Briefcase, RefreshCw } from 'lucide-react'
import type { UserType } from '@/types'
import { cn } from '@/lib/utils'

const USER_TYPES: {
  value: UserType
  label: string
  emoji: string
  icon: React.ReactNode
  description: string
  pain: string
}[] = [
  {
    value: 'student',
    label: '학생',
    emoji: '📚',
    icon: <BookOpen className="h-6 w-6" />,
    description: '진로가 고민돼요',
    pain: '적성을 모르겠고, 어떤 직업이 나에게 맞는지 막막해요',
  },
  {
    value: 'jobseeker',
    label: '취준생',
    emoji: '💼',
    icon: <Briefcase className="h-6 w-6" />,
    description: '직무 방향을 모르겠어요',
    pain: '어떤 직무를 준비해야 할지, 무엇부터 해야 할지 모르겠어요',
  },
  {
    value: 'career_changer',
    label: '이직 준비자',
    emoji: '🔄',
    icon: <RefreshCw className="h-6 w-6" />,
    description: '새로운 직무를 원해요',
    pain: '현재 직무가 맞지 않아 새로운 길을 찾고 싶어요',
  },
]

export default function TypeSelectPage() {
  const router = useRouter()
  const supabase = createClient()

  const [selected, setSelected] = useState<UserType | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleNext() {
    if (!selected) return
    setLoading(true)
    setError(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

    const { error } = await supabase
      .from('users')
      .update({ type: selected })
      .eq('id', user.id)

    if (error) {
      setError('저장 중 문제가 발생했어요. 다시 시도해주세요.')
      setLoading(false)
      return
    }

    router.push('/survey')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-lg space-y-8">
        {/* 헤더 */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">지금 상황을 알려주세요</h1>
          <p className="text-muted-foreground text-sm">
            상황에 맞는 맞춤 진단과 액션 플랜을 제공해드려요
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* 유형 카드 */}
        <div className="grid gap-4">
          {USER_TYPES.map((type) => (
            <button
              key={type.value}
              onClick={() => setSelected(type.value)}
              className={cn(
                'w-full text-left rounded-xl border-2 p-5 transition-all duration-200',
                'hover:border-primary/60 hover:bg-accent/50',
                selected === type.value
                  ? 'border-primary bg-primary/5 shadow-sm'
                  : 'border-border bg-card'
              )}
            >
              <div className="flex items-start gap-4">
                <div
                  className={cn(
                    'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl',
                    selected === type.value ? 'bg-primary/10' : 'bg-muted'
                  )}
                >
                  {type.emoji}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-base">{type.label}</span>
                    {selected === type.value && (
                      <span className="text-xs bg-primary text-primary-foreground rounded-full px-2 py-0.5">
                        선택됨
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-foreground/80">{type.description}</p>
                  <p className="text-xs text-muted-foreground">{type.pain}</p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* 다음 버튼 */}
        <Button
          className="w-full"
          size="lg"
          disabled={!selected || loading}
          onClick={handleNext}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              저장 중...
            </>
          ) : (
            '다음 — 진단 시작하기 →'
          )}
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          나중에 변경할 수 있어요
        </p>
      </div>
    </div>
  )
}
