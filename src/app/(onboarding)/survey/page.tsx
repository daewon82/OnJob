'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { getQuestionsForType } from '@/lib/survey-questions'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react'
import type { UserType, SurveyQuestion } from '@/types'
import { cn } from '@/lib/utils'

const STORAGE_KEY = 'onjob_survey_answers'

export default function SurveyPage() {
  const router = useRouter()
  const supabase = createClient()

  const [userType, setUserType] = useState<UserType | null>(null)
  const [questions, setQuestions] = useState<SurveyQuestion[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string | string[] | number>>({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 사용자 유형 로드 + 임시저장 복원
  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }

      const { data: profile } = await supabase
        .from('users')
        .select('type')
        .eq('id', user.id)
        .single()

      if (!profile?.type) { router.push('/type-select'); return }

      const type = profile.type as UserType
      setUserType(type)
      setQuestions(getQuestionsForType(type))

      // 로컬스토리지에서 임시저장 복원
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        try {
          const { type: savedType, answers: savedAnswers, step } = JSON.parse(saved)
          if (savedType === type) {
            setAnswers(savedAnswers)
            setCurrentStep(step)
          }
        } catch { /* ignore */ }
      }

      setLoading(false)
    }
    init()
  }, [router, supabase])

  // 답변 변경 시 로컬스토리지에 임시저장
  useEffect(() => {
    if (!userType || Object.keys(answers).length === 0) return
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ type: userType, answers, step: currentStep })
    )
  }, [answers, currentStep, userType])

  const question = questions[currentStep]
  const progress = questions.length > 0 ? ((currentStep + 1) / questions.length) * 100 : 0
  const currentAnswer = question ? answers[question.id] : undefined
  const isAnswered = currentAnswer !== undefined &&
    (Array.isArray(currentAnswer) ? currentAnswer.length > 0 : currentAnswer !== '')

  function handleSingleSelect(value: string) {
    setAnswers((prev) => ({ ...prev, [question.id]: value }))
  }

  function handleMultiSelect(value: string) {
    const current = (answers[question.id] as string[]) ?? []
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value]
    setAnswers((prev) => ({ ...prev, [question.id]: updated }))
  }

  function handleSlider(value: number) {
    setAnswers((prev) => ({ ...prev, [question.id]: value }))
  }

  function handleNext() {
    if (currentStep < questions.length - 1) {
      setCurrentStep((s) => s + 1)
    } else {
      handleSubmit()
    }
  }

  function handlePrev() {
    if (currentStep > 0) setCurrentStep((s) => s - 1)
  }

  async function handleSubmit() {
    setSubmitting(true)
    setError(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    // 설문 답변 API 전송
    const res = await fetch('/api/survey', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_type: userType,
        answers: Object.entries(answers).map(([question_key, answer]) => ({
          question_key,
          answer,
        })),
      }),
    })

    if (!res.ok) {
      setError('제출 중 문제가 발생했어요. 다시 시도해주세요.')
      setSubmitting(false)
      return
    }

    localStorage.removeItem(STORAGE_KEY)
    router.push('/analyzing')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!question) return null

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* 상단 진행 표시 */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b px-4 py-3 space-y-2">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            {currentStep + 1} / {questions.length}
          </span>
          <Badge variant="outline" className="text-xs">
            {userType === 'student' ? '학생' : userType === 'jobseeker' ? '취준생' : '이직 준비자'}
          </Badge>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      {/* 질문 영역 */}
      <div className="flex-1 flex flex-col max-w-lg mx-auto w-full px-4 py-8">
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-6 flex-1">
          <div className="space-y-2">
            <h2 className="text-xl font-semibold leading-snug">{question.text}</h2>
            {question.type === 'multi' && (
              <p className="text-xs text-muted-foreground">여러 개 선택 가능</p>
            )}
          </div>

          {/* 단일 선택 */}
          {question.type === 'single' && (
            <div className="grid gap-2.5">
              {question.options?.map((option) => (
                <button
                  key={option}
                  onClick={() => handleSingleSelect(option)}
                  className={cn(
                    'w-full text-left rounded-lg border px-4 py-3 text-sm transition-all duration-150',
                    'hover:border-primary/50 hover:bg-accent/50',
                    currentAnswer === option
                      ? 'border-primary bg-primary/5 font-medium'
                      : 'border-border bg-card'
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          )}

          {/* 다중 선택 */}
          {question.type === 'multi' && (
            <div className="flex flex-wrap gap-2">
              {question.options?.map((option) => {
                const selected = ((currentAnswer as string[]) ?? []).includes(option)
                return (
                  <button
                    key={option}
                    onClick={() => handleMultiSelect(option)}
                    className={cn(
                      'rounded-full border px-4 py-2 text-sm transition-all duration-150',
                      'hover:border-primary/50',
                      selected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-foreground'
                    )}
                  >
                    {option}
                  </button>
                )
              })}
            </div>
          )}

          {/* 슬라이더 (성격 성향) */}
          {question.type === 'slider' && (
            <div className="space-y-4 py-2">
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={(currentAnswer as number) ?? 3}
                onChange={(e) => handleSlider(Number(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{question.sliderMin}</span>
                <span>{question.sliderMax}</span>
              </div>
              <div className="flex justify-center gap-1">
                {[1, 2, 3, 4, 5].map((v) => (
                  <span
                    key={v}
                    className={cn(
                      'h-2 w-2 rounded-full transition-colors',
                      (currentAnswer as number ?? 3) >= v ? 'bg-primary' : 'bg-muted'
                    )}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 네비게이션 버튼 */}
        <div className="flex gap-3 pt-6">
          <Button
            variant="outline"
            size="lg"
            onClick={handlePrev}
            disabled={currentStep === 0 || submitting}
            className="flex-none w-14"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <Button
            size="lg"
            className="flex-1"
            disabled={!isAnswered || submitting}
            onClick={handleNext}
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                제출 중...
              </>
            ) : currentStep === questions.length - 1 ? (
              'AI 분석 시작 →'
            ) : (
              <>
                다음
                <ChevronRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
