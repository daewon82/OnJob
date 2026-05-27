'use client'

import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Lock, Clock, Sparkles, ChevronRight, CheckCircle2 } from 'lucide-react'
import type { Plan } from '@/lib/subscription'
import { cn } from '@/lib/utils'

interface Mission {
  id: string
  title: string
  description: string
  period: string
  estimated_time: string
  status: string
  day: number
}

interface CareerResult {
  id: string
  career: string
  score: number
  rank: number
}

interface Props {
  careerResult: CareerResult
  todayMissions: Mission[]
  weekMissions: Mission[]
  monthMissions: Mission[]
  plan: Plan
}

export function MissionsClient({ careerResult, todayMissions, weekMissions, monthMissions, plan }: Props) {
  const router = useRouter()
  const isPremium = plan === 'premium'

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-lg mx-auto px-4 py-8 space-y-6">
        {/* 헤더 */}
        <div className="space-y-2">
          <button
            onClick={() => router.push('/results')}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← 결과로 돌아가기
          </button>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-sm font-semibold">
              🎯 {careerResult.career}
            </Badge>
            <span className="text-sm text-muted-foreground">적합도 {careerResult.score}%</span>
          </div>
          <h1 className="text-2xl font-bold">오늘 해야 할 일</h1>
        </div>

        {/* 오늘 미션 (무료 1개 공개) */}
        <div className="space-y-3">
          {todayMissions.slice(0, isPremium ? undefined : 1).map((mission) => (
            <Card key={mission.id} className="border-primary/30 bg-primary/5">
              <CardContent className="p-5 space-y-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge className="text-xs">Day {mission.day} · 오늘</Badge>
                    {mission.status === 'completed' && (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    )}
                  </div>
                  <h3 className="font-semibold text-base leading-snug">{mission.title}</h3>
                  <p className="text-sm text-muted-foreground">{mission.description}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  <span>예상 시간: {mission.estimated_time}</span>
                </div>
                {mission.status === 'completed' ? (
                  <Button variant="outline" className="w-full" disabled>
                    <CheckCircle2 className="mr-2 h-4 w-4 text-green-500" />
                    완료한 미션이에요
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    onClick={() => router.push(`/missions/${mission.id}`)}
                  >
                    지금 시작하기
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <Separator />

        {/* 이번 주 미션 */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">이번 주 미션</CardTitle>
            {!isPremium && <Lock className="h-4 w-4 text-muted-foreground" />}
          </div>

          {weekMissions.slice(0, 3).map((mission) => (
            <Card
              key={mission.id}
              className={cn('transition-all', !isPremium && 'opacity-50 pointer-events-none')}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="space-y-0.5 flex-1 min-w-0">
                    <Badge variant="outline" className="text-xs mb-1">Day {mission.day}</Badge>
                    <p className={cn('text-sm font-medium truncate', !isPremium && 'blur-sm select-none')}>
                      {mission.title}
                    </p>
                  </div>
                  {isPremium && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => router.push(`/missions/${mission.id}`)}
                    >
                      시작 →
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Separator />

        {/* 30일 플랜 */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">30일 전체 로드맵</CardTitle>
            {!isPremium && <Lock className="h-4 w-4 text-muted-foreground" />}
          </div>

          {isPremium ? (
            monthMissions.map((mission) => (
              <Card key={mission.id}>
                <CardContent className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <Badge variant="outline" className="text-xs mb-1">Day {mission.day}</Badge>
                    <p className="text-sm font-medium">{mission.title}</p>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => router.push(`/missions/${mission.id}`)}>
                    →
                  </Button>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="border-dashed border-primary/40 bg-primary/5">
              <CardContent className="p-5 space-y-3">
                <p className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">{monthMissions.length}개</span>의 30일 미션이 준비되어 있어요.
                  Premium으로 업그레이드하면 전부 볼 수 있어요.
                </p>
                <Button size="sm" className="w-full gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  월 4,900원으로 전체 보기
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
