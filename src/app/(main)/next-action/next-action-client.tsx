'use client'

import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { TrendingUp, TrendingDown, Minus, Lock, Sparkles, RotateCcw, ChevronRight } from 'lucide-react'
import type { Plan } from '@/lib/subscription'
import { cn } from '@/lib/utils'

interface Props {
  career: string
  careerResultId: string
  prevScore: number
  newScore: number
  delta: number
  aiComment: string
  nextMissionId: string
  nextMissionTitle: string
  nextMissionDay: number
  plan: Plan
}

export function NextActionClient({
  career,
  careerResultId,
  prevScore,
  newScore,
  delta,
  aiComment,
  nextMissionId,
  nextMissionTitle,
  nextMissionDay,
  plan,
}: Props) {
  const router = useRouter()
  const isPremium = plan === 'premium'

  const DeltaIcon = delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus
  const deltaColor = delta > 0 ? 'text-green-500' : delta < 0 ? 'text-red-500' : 'text-muted-foreground'

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-lg mx-auto px-4 py-8 space-y-6">
        {/* 헤더 */}
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">AI 재분석 완료 🤖</p>
          <h1 className="text-2xl font-bold">다음 액션</h1>
        </div>

        {/* 적합도 업데이트 카드 */}
        <Card className={cn(
          'border-2',
          delta > 0 ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/20' :
          delta < 0 ? 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20' :
          'border-border'
        )}>
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Badge variant="outline" className="mb-1">{career}</Badge>
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-black">{newScore}%</span>
                  <div className={cn('flex items-center gap-1 text-sm font-semibold', deltaColor)}>
                    <DeltaIcon className="h-4 w-4" />
                    {delta > 0 ? `+${delta}` : delta === 0 ? '변화 없음' : delta}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">이전: {prevScore}%</p>
              </div>
              <div className="text-right">
                <div className="h-16 w-16 rounded-full border-4 border-primary/20 flex items-center justify-center">
                  <span className="text-lg font-bold text-primary">{newScore}</span>
                </div>
              </div>
            </div>

            {/* AI 코멘트 */}
            {aiComment && (
              <div className="rounded-lg bg-background/60 p-3 border border-border/50">
                <p className="text-sm text-foreground/90">💬 {aiComment}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 직업 바꾸기 (점수 하락 시) */}
        {delta < 0 && (
          <Card className="border-dashed border-muted-foreground/30">
            <CardContent className="p-4 flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                다른 직업을 탐색해볼까요?
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => router.push('/results')}
              >
                <RotateCcw className="mr-2 h-3.5 w-3.5" />
                다시 보기
              </Button>
            </CardContent>
          </Card>
        )}

        <Separator />

        {/* 다음 미션 */}
        {nextMissionId ? (
          <div className="space-y-3">
            <h2 className="font-semibold">다음 미션</h2>
            <Card>
              <CardContent className="p-5 space-y-3">
                <Badge variant="outline">Day {nextMissionDay}</Badge>
                <p className="font-medium">{nextMissionTitle}</p>
                <Button
                  className="w-full"
                  onClick={() => router.push(`/missions/${nextMissionId}`)}
                >
                  바로 시작하기
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="p-5 text-center space-y-2">
              <p className="text-muted-foreground text-sm">모든 미션을 완료했어요! 🏆</p>
              <Button variant="outline" onClick={() => router.push(`/missions?career_result_id=${careerResultId}`)}>
                미션 목록 보기
              </Button>
            </CardContent>
          </Card>
        )}

        {/* 오늘 미션 돌아가기 */}
        <Button
          variant="ghost"
          className="w-full text-muted-foreground"
          onClick={() => router.push(`/missions?career_result_id=${careerResultId}`)}
        >
          오늘 미션 목록으로
        </Button>

        <Separator />

        {/* 30일 플랜 Premium 업셀 */}
        {!isPremium && (
          <Card className="border-dashed border-primary/40 bg-primary/5">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-primary" />
                <span className="font-semibold text-sm">30일 전체 로드맵 잠금</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Premium으로 업그레이드하면 30일 전체 미션, 진행률 추적,
                상세 AI 분석 리포트를 받을 수 있어요.
              </p>
              <Button className="w-full gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                월 4,900원으로 시작하기
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
