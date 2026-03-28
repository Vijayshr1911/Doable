'use client'

import { useState } from 'react'
import { RotateCcw, Sparkles, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TaskCard } from '@/components/task-card'
import { PlanSkeleton } from '@/components/plan-skeleton'
import type { DailyPlan } from '@/lib/types'

type PlanViewProps = {
  plan: DailyPlan | null
  loading: boolean
  onRegenerate: () => void
  onEdit: () => void
}

export function PlanView({ plan, loading, onRegenerate, onEdit }: PlanViewProps) {
  const [isOffTrack, setIsOffTrack] = useState(false)

  const activeTasks = isOffTrack ? plan?.bad_day_plan.tasks : plan?.good_day_plan.tasks

  return (
    <div className="flex flex-col flex-1 pb-28">
      {/* Header */}
      <header className="px-6 pt-10 pb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onEdit}
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Edit inputs"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight text-balance">
              {loading
                ? 'Building your plan...'
                : isOffTrack
                ? 'Your Bad Day Plan'
                : 'Your Good Day Plan'}
            </h1>
            {!loading && (
              <p className="text-muted-foreground text-sm mt-0.5">
                {isOffTrack ? 'Focus on just the first task' : 'Here is what to tackle today'}
              </p>
            )}
          </div>
        </div>

        {!loading && plan && (
          <button
            onClick={onRegenerate}
            className="p-2 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary/40 transition-all"
            aria-label="Regenerate plan"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </header>

      {/* Content */}
      <div className="flex-1 px-6 flex flex-col gap-4">
        {loading ? (
          <PlanSkeleton />
        ) : plan && activeTasks ? (
          <>
            {activeTasks.map((task, i) => (
              <TaskCard
                key={task.id}
                task={task}
                dimmed={isOffTrack && i !== 0}
                highlighted={isOffTrack && i === 0}
              />
            ))}

            {/* Trade-off explanation card */}
            <div className="rounded-2xl bg-blue-50 border border-blue-100 p-4 flex gap-3 mt-2">
              <span className="shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4 text-blue-500" />
              </span>
              <p className="text-sm italic text-blue-700 leading-relaxed">
                {plan.tradeoff_explanation}
              </p>
            </div>
          </>
        ) : null}
      </div>

      {/* Sticky bottom button */}
      {!loading && plan && (
        <div className="fixed bottom-0 left-0 right-0 flex justify-center px-6 pb-8 pt-4 bg-gradient-to-t from-background via-background/90 to-transparent pointer-events-none">
          <div className="w-full max-w-[480px] pointer-events-auto">
            <Button
              onClick={() => setIsOffTrack((prev) => !prev)}
              size="lg"
              className={`w-full h-14 text-base font-semibold rounded-xl transition-colors ${
                isOffTrack
                  ? 'bg-green-500 hover:bg-green-600 text-white'
                  : 'bg-amber-500 hover:bg-amber-600 text-white'
              }`}
            >
              {isOffTrack ? 'Back on Track' : "I'm Off Track"}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
