'use client'

import { useState } from 'react'
import { PlanningForm } from '@/components/planning-form'
import { PlanView } from '@/components/plan-view'
import type { DailyPlan } from '@/lib/types'

export type EnergyLevel = 'low' | 'medium' | 'high'

export type PlanFormData = {
  goals: string
  energyLevel: EnergyLevel
  availableHours: number
}

export default function DoablePage() {
  const [plan, setPlan] = useState<DailyPlan | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState<PlanFormData | null>(null)

  const generate = async (data: PlanFormData) => {
    setLoading(true)
    setError(null)
    setFormData(data)
    try {
      const res = await fetch('/api/plan/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const body = await res.json()
        throw new Error(body.error ?? 'Something went wrong')
      }
      const result = await res.json()
      setPlan(result)
    } catch (err) {
      console.error('[DoablePage] Error generating plan:', err)
      setError(err instanceof Error ? err.message : 'Failed to generate plan. Please try again.')
      setPlan(null)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerate = (data: PlanFormData) => {
    setPlan(null)
    generate(data)
  }

  const handleRegenerate = () => {
    if (!formData) return
    setPlan(null)
    generate(formData)
  }

  // Go back to form with all inputs pre-filled — nothing is cleared
  const handleEdit = () => {
    setPlan(null)
    setError(null)
  }

  const showForm = !plan && !loading

  return (
    <main className="min-h-screen bg-background flex flex-col items-center">
      <div className="w-full max-w-[480px] min-h-screen flex flex-col mx-auto">
        {showForm ? (
          <>
            <PlanningForm onGenerate={handleGenerate} savedData={formData} />
            {error && (
              <div className="px-6 pb-6">
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              </div>
            )}
          </>
        ) : (
          <PlanView
            plan={plan}
            loading={loading}
            onRegenerate={handleRegenerate}
            onEdit={handleEdit}
          />
        )}
      </div>
    </main>
  )
}
