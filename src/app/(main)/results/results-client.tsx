'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Loader2, Lock, Sparkles, Trophy, Medal, Award } from 'lucide-react'
import type { CareerResult } from '@/types'
import type { Plan } from '@/lib/subscription'
import { cn } from '@/lib/utils'

const RANK_CONFIG = [
  { icon: Trophy,  label: '1위', color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-950/30', border: 'border-yellow-200 dark:border-yellow-800' },
  { icon: Medal,   label: '2위', color: 'text-slate-400',  bg: 'bg-slate-50 dark:bg-slate-900',      border: 'border-slate-200 dark:border-slate-700' },
  { icon: Award,   label: '3위', color: 'text-amber-600',  bg: 'bg-amber-50 dark:bg-amber-950/30',   border: 'border-amber-200 dark:border-amber-800' },
]

interface Props {
  results: CareerResult[]
  nickname: string
  plan: Plan
}

export function ResultsClient({ results, nickname, plan }: Props) {
  const router = useRouter()
  const [loadingId, setLoadingId] = useState<string | null>(null)

  async function handleStartMission(result: CareerResult) {
    setLoadingId(result.id)
    // 미션 생성 API 호출
    await fetch('/api/actions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ career_result_id: result.id }),
    })
    router.push(`/missions?career_result_id=${result.id}`)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-lg mx-auto px-4 py-8 space-y-6">
        {/* 헤더 */}
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">AI 분석 완료 ✓</p>
          <h1 className="text-2xl font-bold tracking-tight">
            {nickname}님의 커리어 분석 결과
          </h1>
          <p className="text-sm text-muted-foreground">
            설문 데이터를 기반으로 가장 잘 맞는 직업 3개를 찾았어요
          </p>
        </div>

        {/* TOP3 카드 */}
        <div className="space-y-4">
          {results.map((result, i) => {
            const config = RANK_CONFIG[i] ?? RANK_CONFIG[2]
            const Icon = config.icon
            const isLoading = loadingId === result.id
            const isFirst = i === 0

            return (
              <Card
                key={result.id}
                className={cn(
                  'border-2 transition-all duration-200',
                  config.border,
                  config.bg,
                  isFirst && 'shadow-md'
                )}
              >
                <CardContent className="p-5 space-y-4">
                  {/* 순위 + 직업명 */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Icon className={cn('h-5 w-5 shrink-0', config.color)} />
                      <div>
                        <span className="text-xs text-muted-foreground">{config.label}</span>
                        <h2 className="text-lg font-bold leading-tight">{result.career}</h2>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className={cn('text-2xl font-black', config.color)}>
                        {result.score}%
                      </div>
                      <div className="text-xs text-muted-foreground">적합도</div>
                    </div>
                  </div>

                  {/* 적합도 바 */}
                  <div className="h-2 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                    <div
                      className={cn('h-full rounded-full transition-all duration-1000', {
                        'bg-yellow-400': i === 0,
                        'bg-slate-400': i === 1,
                        'bg-amber-500': i === 2,
                      })}
                      style={{ width: `${result.score}%` }}
                    />
                  </div>

                  {/* 추천 이유 */}
                  <div className="flex flex-wrap gap-2">
                    {(result.reason as string[]).map((r: string) => (
                      <Badge key={r} variant="secondary" className="text-xs">
                        {r}
                      </Badge>
                    ))}
                  </div>

                  {/* 미션 시작 버튼 */}
                  <Button
                    className="w-full"
                    variant={isFirst ? 'default' : 'outline'}
                    onClick={() => handleStartMission(result)}
                    disabled={!!loadingId}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        미션 준비 중...
                      </>
                    ) : (
                      `이 직업으로 시작하기 →`
                    )}
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <Separator />

        {/* Premium 업셀 */}
        {plan === 'free' && (
          <Card className="border-dashed border-primary/40 bg-primary/5">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-primary" />
                <span className="font-semibold text-sm">30일 액션 플랜 잠금</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Premium으로 업그레이드하면 30일 전체 미션, AI 재분석, 진행률 추적이 제공돼요.
              </p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">월 4,900원~</span>
                <Button size="sm" variant="default" className="gap-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  Premium 시작하기
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
