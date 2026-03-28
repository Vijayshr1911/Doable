'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import type { EnergyLevel, PlanFormData } from '@/app/page'

type PlanningFormProps = {
  onGenerate: (data: PlanFormData) => void
  savedData: PlanFormData | null
}

const energyOptions: { value: EnergyLevel; label: string; emoji: string }[] = [
  { value: 'low', label: 'Low', emoji: '😴' },
  { value: 'medium', label: 'Medium', emoji: '😐' },
  { value: 'high', label: 'High', emoji: '⚡' },
]

export function PlanningForm({ onGenerate, savedData }: PlanningFormProps) {
  const [goals, setGoals] = useState(savedData?.goals ?? '')
  const [energy, setEnergy] = useState<EnergyLevel>(savedData?.energyLevel ?? 'medium')
  const [hours, setHours] = useState(savedData?.availableHours ?? 4)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onGenerate({ goals, energyLevel: energy, availableHours: hours })
  }

  return (
    <div className="flex flex-col flex-1 px-6 py-10">
      {/* Header */}
      <header className="mb-10">
        <h1 className="text-4xl font-bold text-foreground tracking-tight">Doable</h1>
        <p className="text-muted-foreground mt-1 text-base">Your AI daily planner</p>
      </header>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col flex-1 gap-8">
        {/* Goals textarea */}
        <div className="flex flex-col gap-2">
          <label htmlFor="goals" className="text-sm font-semibold text-foreground">
            What are your goals this week?
          </label>
          <Textarea
            id="goals"
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            placeholder="e.g. Finish project proposal, Go to gym 3x, Read 30 min daily"
            className="min-h-[120px] resize-none text-base leading-relaxed"
            required
          />
        </div>

        {/* Energy selector */}
        <div className="flex flex-col gap-3">
          <span className="text-sm font-semibold text-foreground">{"Today's energy level"}</span>
          <div className="grid grid-cols-3 gap-3">
            {energyOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setEnergy(opt.value)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl border-2 py-4 px-2 transition-all font-medium text-sm
                  ${
                    energy === opt.value
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-foreground hover:border-primary/40'
                  }`}
                aria-pressed={energy === opt.value}
              >
                <span className="text-2xl leading-none">{opt.emoji}</span>
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Hours input */}
        <div className="flex flex-col gap-2">
          <label htmlFor="hours" className="text-sm font-semibold text-foreground">
            Available hours today
          </label>
          <div className="flex items-center gap-4">
            <input
              id="hours"
              type="number"
              min={1}
              max={12}
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="w-24 rounded-lg border border-border bg-card px-4 py-3 text-lg font-semibold text-foreground text-center focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <span className="text-muted-foreground text-sm">hours available</span>
          </div>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Submit button */}
        <Button
          type="submit"
          size="lg"
          className="w-full h-14 text-base font-semibold rounded-xl bg-primary text-primary-foreground"
        >
          {savedData ? 'Regenerate My Plan' : 'Generate My Plan'}
        </Button>
      </form>
    </div>
  )
}
