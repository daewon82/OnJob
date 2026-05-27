'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Clock, Lightbulb, CheckCircle2, Loader2, ChevronLeft } from 'lucide-react'

interface Mission {
  id: string
  title: string
  description: string
  estimated_time: string
  hint: string
  period: string
  day: number
  career_results: {
    id: string
    career: string
    score: number
  }
}

interface Props {
  mission: Mission
}

export function MissionCheckClient({ mission }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const careerResultId = mission.career_results?.id

  async function handleComplete() {
    setLoading(true)
    await fetch('/api/actions/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mission_id: mission.id, status: 'completed' }),
    })
    router.push(`/missions/${mission.id}/feedback`)
  }

  async function handleSkip() {
    await fetch('/api/actions/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mission_id: mission.id, status: 'skipped' }),
    })
    router.push(`/missions?career_result_id=${careerResultId}`)
  }

  // 미션 설명을 단계별로 분리
  const steps = mission.description
    .split(/[.!?。]\s+/)
    .filter(Boolean)
    .slice(0, 4)

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-lg mx-auto px-4 py-8 space-y-6">
        {/* 뒤로가기 */}
        <button
          onClick={() => router.push(`/missions?career_result_id=${careerResultId}`)}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          오늘 미션으로
        </button>

        {/* 미션 제목 */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="outline">Day {mission.day}</Badge>
            <Badge variant="secondary">{mission.career_results?.career}</Badge>
          </div>
          <h1 className="text-xl font-bold leading-snug">{mission.title}</h1>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            예상 시간: {mission.estimated_time}
          </div>
        </div>

        {/* 미션 가이드 */}
        <Card>
          <CardContent className="p-5 space-y-4">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
              미션 가이드
            </h2>
            <ol className="space-y-3">
              {steps.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                    {i + 1}
                  </span>
                  <span className="text-foreground/90">{step}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        {/* 힌트 */}
        <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30">
          <CardContent className="p-4 flex items-start gap-3">
            <Lightbulb className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
            <p className="text-sm text-amber-900 dark:text-amber-200">{mission.hint}</p>
          </CardContent>
        </Card>

        <Separator />

        {/* 완료 여부 */}
        <div className="space-y-3">
          <p className="font-semibold text-base">다 했나요? 🙌</p>

          <Button
            className="w-full"
            size="lg"
            onClick={handleComplete}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                처리 중...
              </>
            ) : (
              <>
                <CheckCircle2 className="mr-2 h-5 w-5" />
                완료했어요!
              </>
            )}
          </Button>

          <Button
            variant="ghost"
            className="w-full text-muted-foreground"
            onClick={handleSkip}
            disabled={loading}
          >
            나중에 할게요
          </Button>
        </div>
      </div>
    </div>
  )
}
