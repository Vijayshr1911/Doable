export interface Task {
  id: string
  name: string
  duration_minutes: number
  goal_tag: string
  energy_required: 'low' | 'medium' | 'high'
}

export interface DailyPlan {
  good_day_plan: { tasks: Task[] }
  bad_day_plan: { tasks: Task[] }
  tradeoff_explanation: string
  behavioral_note?: string | null
}

export interface WeeklyCommitment {
  id: string
  goal_id: string
  milestone_text: string
  sessions_per_week: number
  duration_minutes: number
  week_start_date: string
  is_active: boolean
}
