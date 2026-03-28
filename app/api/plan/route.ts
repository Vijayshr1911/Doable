import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  const { goals, energy, hours } = await req.json()

  const taskCount = Math.min(Math.max(3, Math.round(hours * 0.8)), 7)

  const systemPrompt = `You are an AI daily planner. Respond only with valid JSON, no markdown, no explanation.`

  const userPrompt = `Create a focused, realistic daily plan.

Weekly goals: ${goals}
Current energy level: ${energy}
Available hours today: ${hours}

Rules:
- Generate exactly ${taskCount} tasks
- Total task duration must fit within ${hours} hours (${hours * 60} minutes)
- Match task difficulty to energy level: ${energy}
- For low energy: prefer simple, low-effort tasks
- For high energy: include deep work and challenging tasks
- goal field: 1-3 word label referencing one of their weekly goals
- Keep task names concise and actionable

Return this exact JSON shape:
{
  "tasks": [
    {
      "name": "string",
      "duration": number,
      "goal": "string",
      "energy": "low" | "medium" | "high"
    }
  ],
  "tradeoffExplanation": "string (2-3 sentences explaining why the plan was structured this way given the user's energy level and available time)"
}`

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    })

    const text = (message.content[0] as { type: 'text'; text: string }).text
    const plan = JSON.parse(text)
    return NextResponse.json(plan)
  } catch (err) {
    console.error('[/api/plan] Error:', err)
    // Deterministic fallback plan
    const fallbackTasks = Array.from({ length: Math.min(taskCount, 3) }, (_, i) => ({
      name: `Task ${i + 1}: Review your top goal`,
      duration: Math.floor((hours * 60) / 3),
      goal: 'Weekly goal',
      energy: 'low' as const,
    }))
    return NextResponse.json({
      tasks: fallbackTasks,
      tradeoffExplanation:
        'This is a simplified fallback plan. Please try regenerating for a personalized plan.',
    })
  } finally {
    clearTimeout(timeout)
  }
}
