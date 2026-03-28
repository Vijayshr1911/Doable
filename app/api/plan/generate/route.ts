import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import type { DailyPlan } from '@/lib/types'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SYSTEM_PROMPT = `You are Doable, an AI daily planning agent for busy professionals. Generate realistic daily plans. Output ONLY valid JSON — no explanation, no markdown, no code blocks. Just the raw JSON object.`

export async function POST(req: NextRequest) {
  const { goals, energyLevel, availableHours } = await req.json()

  const userPrompt = `Create a daily plan for this person:
Goals this week: ${goals}
Energy level today: ${energyLevel}
Available hours: ${availableHours}

Generate two plans. Good Day Plan = ambitious but realistic for available time. Bad Day Plan = minimum viable tasks to maintain momentum (2-3 tasks max, under 90 min total).

Return EXACTLY this JSON structure:
{
  "good_day_plan": {
    "tasks": [
      { "id": "1", "name": "specific actionable task", "duration_minutes": 45, "goal_tag": "short label", "energy_required": "high" }
    ]
  },
  "bad_day_plan": {
    "tasks": [
      { "id": "1", "name": "most important task only", "duration_minutes": 30, "goal_tag": "short label", "energy_required": "low" }
    ]
  },
  "tradeoff_explanation": "2-3 sentences explaining what was prioritized and what was left out and why. Make it feel personal."
}

Rules:
- Total good_day_plan duration must not exceed ${availableHours * 60} minutes.
- Tasks must be specific, not vague. Match intensity to energy level.
- PRIORITY ORDER: Any deliverable with a due date or deadline takes the highest priority and must appear first in the plan, even if it displaces personal activities (prayer, family time, exercise, etc.). Deadlines are non-negotiable; personal activities can be shortened or deferred when time is tight.
- If there are no deadline-driven tasks, use the person's stated energy level to determine ordering.`

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt }],
    })

    clearTimeout(timeout)

    const text = (message.content[0] as { type: 'text'; text: string }).text
    const plan = JSON.parse(text) as DailyPlan
    return NextResponse.json(plan)
  } catch (err) {
    clearTimeout(timeout)
    console.error('[/api/plan/generate] Error:', err)
    return NextResponse.json({ error: 'Failed to generate plan. Please try again.' }, { status: 500 })
  }
}
