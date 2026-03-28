'use client'

import type { Task } from '@/lib/types'

type TaskCardProps = {
  task: Task
  dimmed?: boolean
  highlighted?: boolean
}

const energyColors: Record<Task['energy_required'], string> = {
  high: 'bg-red-500',
  medium: 'bg-yellow-400',
  low: 'bg-green-500',
}

const energyLabels: Record<Task['energy_required'], string> = {
  high: 'High energy',
  medium: 'Medium energy',
  low: 'Low energy',
}

export function TaskCard({ task, dimmed = false, highlighted = false }: TaskCardProps) {
  return (
    <div
      className={`rounded-2xl border bg-card p-4 flex flex-col gap-3 transition-all duration-300
        ${dimmed ? 'opacity-40' : 'opacity-100'}
        ${highlighted ? 'border-2 border-foreground shadow-md' : 'border-border'}
      `}
    >
      {/* Top row: name + energy dot */}
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-foreground text-base leading-snug flex-1">
          {task.name}
        </h3>
        <span
          className={`mt-1 shrink-0 w-2.5 h-2.5 rounded-full ${energyColors[task.energy_required]}`}
          title={energyLabels[task.energy_required]}
          aria-label={energyLabels[task.energy_required]}
        />
      </div>

      {/* Badges row */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="rounded-full bg-secondary text-secondary-foreground text-xs font-semibold px-3 py-1">
          {task.duration_minutes} min
        </span>
        <span className="rounded-full bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-1 border border-blue-100">
          {task.goal_tag}
        </span>
      </div>
    </div>
  )
}
