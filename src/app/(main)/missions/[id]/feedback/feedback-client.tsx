'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import { Loader2, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

const INTEREST_EMOJIS = ['😩', '😕', '😐', '🙂', '😄']
const DIFFICULTY_LABELS = ['매우 쉬움', '쉬움', '적당함', '어려움', '매우 어려움']

interface Mission {
  id: string
  title: string
  career_results: {
    id: string
    career: string
  }
}

interface Props {
  mission: Mission
}

export function FeedbackClient({ mission }: Props) {
  const router = useRouter()

  const [interest, setInterest] = useState<number | null>(null)   // 1~5
  const [difficulty, setDifficulty] = useState<number>(3)          // 1~5
  const [flowState, setFlowState] = useState<boolean | null>(null)
  const [memo, setMemo] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isValid = interest !== null && flowState !== null

  async function handleSubmit() {
    if (!isValid) return
    setLoading(true)
    setError(null)

    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mission_id: mission.id,
        interest_score: interest,
        difficulty_score: difficulty,
        flow_state: flowState,
        memo: memo.trim() || undefined,
      }),
    })

    if (!res.ok) {
      setError('제출 중 문제가 발생했어요.')
      setLoading(false)
      return
    }

    const data = await res.json()
    const careerResultId = mission.career_results?.id

    // re-analysis 결과를 쿼리 파라미터로 전달
    if (data.reanalysis) {
      const params = new URLSearchParams({
        career_result_id: careerResultId,
        prev_score: String(data.reanalysis.previous_score),
        new_score: String(data.reanalysis.updated_score),
        delta: String(data.reanalysis.score_delta),
        comment: data.reanalysis.ai_comment,
        next_mission_id: data.reanalysis.next_mission?.id ?? '',
        next_mission_title: data.reanalysis.next_mission?.title ?? '',
        next_mission_day: String(data.reanalysis.next_mission?.day ?? ''),
      })
      router.push(`/next-action?${params.toString()}`)
    } else {
      router.push(`/missions?career_result_id=${careerResultId}`)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-lg mx-auto px-4 py-8 space-y-6">
        {/* 완료 축하 */}
        <div className="text-center space-y-1 py-4">
          <div className="text-4xl">🎉</div>
          <h1 className="text-xl font-bold">미션 완료!</h1>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {mission.title}
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* 재미 점수 */}
        <Card>
          <CardContent className="p-5 space-y-4">
            <p className="font-semibold">얼마나 재미있었나요?</p>
            <div className="flex justify-between gap-2">
              {INTEREST_EMOJIS.map((emoji, i) => {
                const val = i + 1
                return (
                  <button
                    key={val}
                    onClick={() => setInterest(val)}
                    className={cn(
                      'flex-1 flex flex-col items-center gap-1 rounded-xl py-3 border-2 transition-all duration-150',
                      interest === val
                        ? 'border-primary bg-primary/10 scale-105'
                        : 'border-transparent bg-muted/50 hover:bg-muted'
                    )}
                  >
                    <span className="text-2xl">{emoji}</span>
                    <span className="text-xs text-muted-foreground">{val}</span>
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* 난이도 */}
        <Card>
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <p className="font-semibold">어느 정도 어려웠나요?</p>
              <span className="text-sm text-primary font-medium">
                {DIFFICULTY_LABELS[difficulty - 1]}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={difficulty}
              onChange={(e) => setDifficulty(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>쉬움</span>
              <span>어려움</span>
            </div>
          </CardContent>
        </Card>

        {/* 몰입도 */}
        <Card>
          <CardContent className="p-5 space-y-4">
            <p className="font-semibold">시간 가는 줄 몰랐나요?</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setFlowState(true)}
                className={cn(
                  'rounded-xl border-2 py-4 text-sm font-medium transition-all',
                  flowState === true
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-card hover:border-primary/40'
                )}
              >
                ⚡ 네, 몰랐어요
              </button>
              <button
                onClick={() => setFlowState(false)}
                className={cn(
                  'rounded-xl border-2 py-4 text-sm font-medium transition-all',
                  flowState === false
                    ? 'border-muted-foreground bg-muted text-foreground'
                    : 'border-border bg-card hover:border-muted-foreground/40'
                )}
              >
                😅 조금 지루했어요
              </button>
            </div>
          </CardContent>
        </Card>

        {/* 메모 */}
        <Card>
          <CardContent className="p-5 space-y-3">
            <p className="font-semibold">한 줄 메모 <span className="text-muted-foreground font-normal text-sm">(선택)</span></p>
            <Textarea
              placeholder="느낀 점, 발견한 것, 다음에 해보고 싶은 것..."
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              maxLength={200}
              rows={3}
              className="resize-none"
            />
            <p className="text-xs text-right text-muted-foreground">{memo.length}/200</p>
          </CardContent>
        </Card>

        <Separator />

        <Button
          className="w-full"
          size="lg"
          disabled={!isValid || loading}
          onClick={handleSubmit}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              AI에게 전달 중...
            </>
          ) : (
            '🤖 AI에게 전달하기'
          )}
        </Button>
      </div>
    </div>
  )
}
