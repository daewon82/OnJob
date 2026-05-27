'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { AlertCircle, RefreshCw } from 'lucide-react'

const ANALYSIS_STEPS = [
  { label: '흥미 패턴 분석 중...', duration: 1800 },
  { label: '능력 지표 측정 중...', duration: 1600 },
  { label: '직업 적합도 계산 중...', duration: 2200 },
  { label: '맞춤 액션 플랜 생성 중...', duration: 1800 },
]

export default function AnalyzingPage() {
  const router = useRouter()

  const [stepIndex, setStepIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function runAnalysis() {
      // 단계별 애니메이션
      for (let i = 0; i < ANALYSIS_STEPS.length; i++) {
        if (cancelled) return
        setStepIndex(i)

        // 해당 단계 진행률 증가
        const startProgress = (i / ANALYSIS_STEPS.length) * 100
        const endProgress = ((i + 1) / ANALYSIS_STEPS.length) * 95 // 최대 95% (완료 전)
        const duration = ANALYSIS_STEPS[i].duration
        const interval = 50
        const steps = duration / interval
        const increment = (endProgress - startProgress) / steps

        for (let j = 0; j < steps; j++) {
          if (cancelled) return
          await new Promise((r) => setTimeout(r, interval))
          setProgress((prev) => Math.min(prev + increment, endProgress))
        }

        setCompletedSteps((prev) => [...prev, i])
      }

      if (cancelled) return

      // 실제 AI 추천 API 호출
      try {
        const res = await fetch('/api/career/recommendation', { method: 'POST' })
        if (!res.ok) throw new Error('API failed')
        setProgress(100)
        await new Promise((r) => setTimeout(r, 600))
        router.push('/results')
      } catch {
        if (!cancelled) setFailed(true)
      }
    }

    runAnalysis()
    return () => { cancelled = true }
  }, [router])

  if (failed) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center space-y-4 max-w-sm">
          <div className="flex justify-center">
            <AlertCircle className="h-12 w-12 text-destructive" />
          </div>
          <h2 className="text-lg font-semibold">분석 중 문제가 생겼어요</h2>
          <p className="text-sm text-muted-foreground">
            잠시 후 다시 시도해주세요
          </p>
          <Button
            onClick={() => { setFailed(false); setProgress(0); setStepIndex(0); setCompletedSteps([]) }}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            다시 시도
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-8">
        {/* 중앙 아이콘 */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
              <span className="text-4xl animate-pulse">🤖</span>
            </div>
          </div>
          <h1 className="text-xl font-bold">AI가 분석하고 있어요</h1>
          <p className="text-sm text-muted-foreground">잠깐이면 돼요, 약 8초</p>
        </div>

        {/* 진행률 */}
        <div className="space-y-2">
          <Progress value={progress} className="h-2" />
          <p className="text-right text-xs text-muted-foreground">
            {Math.round(progress)}%
          </p>
        </div>

        {/* 단계별 상태 */}
        <div className="space-y-3">
          {ANALYSIS_STEPS.map((step, i) => {
            const isDone = completedSteps.includes(i)
            const isCurrent = stepIndex === i && !isDone

            return (
              <div
                key={i}
                className={`flex items-center gap-3 text-sm transition-opacity duration-500 ${
                  i > stepIndex ? 'opacity-30' : 'opacity-100'
                }`}
              >
                <span className="w-5 text-base shrink-0">
                  {isDone ? '✓' : isCurrent ? '◌' : '○'}
                </span>
                <span
                  className={
                    isDone
                      ? 'text-foreground'
                      : isCurrent
                      ? 'text-primary font-medium'
                      : 'text-muted-foreground'
                  }
                >
                  {isDone ? step.label.replace('중...', '완료') : step.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
