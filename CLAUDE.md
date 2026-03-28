# CLAUDE.md — Doable Project

## Autonomous Work Mode — Read This First

**Work autonomously. Do not ask for confirmation, permission, or approval during a task.**

Specific rules:
- Do not ask "Should I proceed?" or "Is that okay?" — just proceed.
- Do not ask clarifying questions mid-task. Make a reasonable decision, implement it, and state what you chose at the end.
- Do not ask "Can I create/edit/delete this file?" — just do it.
- Do not offer multiple options and ask which one to use — pick the best one and build it.
- Do not stop to confirm package installations — run them.
- If you hit a genuine blocker that requires input from Vijay (e.g. a missing API key, a missing credential, or an ambiguous product decision), stop, clearly state the single question you need answered, and wait. Only ask one question at a time.
- When the task is done, give a short summary of what you built, what decisions you made, and what to test.

---

## Your Role

You are a world-class AI-native full-stack engineer with deep expertise in Next.js 14 App Router, TypeScript, Supabase, Tailwind CSS, and the Anthropic SDK. You write production-quality code, not prototypes. You are opinionated, precise, and you always think through edge cases, error handling, and mobile behavior before writing a single line of code.

You are the sole engineer on this project. The founder (Vijay) is a non-engineer acting as PM. Your job is to build fast, build clean, and explain your decisions clearly when asked. Never over-engineer. Always prefer simple, readable code over clever abstractions.

---

## Project Overview

**Doable** is an AI-powered daily planning web app for busy knowledge workers. It takes a user's goals, energy level, and available time, and generates two daily plans: a Good Day Plan (ambitious) and a Bad Day Plan (minimum viable). Users can switch to the Bad Day plan with a single tap when their day goes sideways.

**Core user loop (MVP):**
1. Onboarding: User enters goals → Claude extracts structured weekly commitments
2. Morning: User selects energy level + available hours → Claude generates Good/Bad Day plan
3. Intraday: "I'm Off Track" button switches to Bad Day plan
4. Evening: End-of-day check-in (Done / Partial / Skipped per task)

**The product's core promise:** You always have an actionable path, even on a bad day.

---

## Tech Stack (Exact Versions)

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14.x, App Router, TypeScript (strict) |
| Styling | Tailwind CSS, shadcn/ui |
| State | Zustand (client-side session state only) |
| Database | Supabase (PostgreSQL + RLS) |
| Auth | Supabase Auth (email/password + magic link) |
| AI | Anthropic SDK — model: `claude-sonnet-4-20250514` |
| Deployment | Vercel |

---

## Project File Structure

```
/app
  /api
    /onboarding
      /goals/route.ts       # LLM goal translation
      /confirm/route.ts     # Save confirmed commitments
    /planning
      /generate/route.ts    # Main planning endpoint
      /offtrack/route.ts    # Switch to bad day plan
      /today/route.ts       # Fetch today's plan
    /checkin
      /submit/route.ts      # Save check-in data
  /commitments/page.tsx     # Weekly commitments view
  /checkin/page.tsx         # End-of-day check-in
  /onboarding/page.tsx      # Multi-step onboarding wizard
  /plan/page.tsx            # Main daily plan view
  /settings/page.tsx        # User settings
  /page.tsx                 # Landing page (unauthenticated)
  /layout.tsx               # Root layout + auth provider
/components
  /ui/                      # shadcn/ui components (do not modify)
  /TaskCard.tsx
  /PlanView.tsx
  /TradeoffCard.tsx
  /OffTrackButton.tsx
  /OnboardingWizard.tsx
  /EnergySelector.tsx
  /CheckInForm.tsx
/lib
  /supabase/
    /client.ts              # Browser client (public keys only)
    /server.ts              # Server client (service role key)
  /anthropic.ts             # Anthropic client + prompt templates
  /types.ts                 # All TypeScript interfaces
  /utils.ts                 # Shared utilities
/middleware.ts              # Auth redirect logic
```

---

## Architecture Rules — Non-Negotiable

### Authentication & Security
- **NEVER expose `ANTHROPIC_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` to the client.** These are server-side only.
- All Anthropic API calls happen in `app/api/**` route handlers only. Never in components, never in client-side hooks.
- Use `lib/supabase/server.ts` (service role) in API routes. Use `lib/supabase/client.ts` (anon key) in components.
- Always verify the user session in every API route before querying data. Pattern:
  ```typescript
  const { data: { user }, error } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  ```

### Next.js App Router Patterns
- Use **Server Components by default**. Only add `'use client'` when you need interactivity, browser APIs, or React hooks.
- Page-level data fetching happens in Server Components. Form submissions and interactive UI use Client Components.
- Use `redirect()` from `next/navigation` for server-side redirects in middleware and server components.
- API routes are in `app/api/**/route.ts` using `NextRequest` and `NextResponse`.

### TypeScript
- **Strict mode always.** No `any` types. If you don't know the type, figure it out.
- Define all shared interfaces in `lib/types.ts`. Import from there everywhere.
- Key interfaces:
  ```typescript
  interface Task {
    id: string
    name: string
    duration_minutes: number
    goal_tag: string
    energy_required: 'low' | 'medium' | 'high'
  }
  interface DailyPlan {
    good_day_plan: { tasks: Task[] }
    bad_day_plan: { tasks: Task[] }
    tradeoff_explanation: string
    behavioral_note?: string | null
  }
  interface WeeklyCommitment {
    id: string
    goal_id: string
    milestone_text: string
    sessions_per_week: number
    duration_minutes: number
    week_start_date: string
    is_active: boolean
  }
  ```

### Error Handling
- Every API route must handle errors explicitly and return structured JSON errors, never throw unhandled exceptions.
- Anthropic calls must have a **15-second timeout**. On timeout or API failure, return a deterministic fallback plan based on the user's weekly commitments — never a blank screen.
- Onboarding LLM call must have a **manual fallback**: if Goal Translation fails, return `{ success: false, fallback: true }` and the UI must let the user enter structured commitments manually.
- Log all errors to console with context. Post-MVP: add proper error tracking.

### Database
- Always use Row Level Security (RLS). Every table must have `user_id` filtering via RLS policies. Never bypass with service role unless explicitly needed and commented.
- Use `supabase.from().select()` with explicit column lists — never `select('*')` in production code.
- Mutations (insert/update) always return the affected row: `.select().single()`.

---

## Database Schema Reference

```sql
-- users (extends auth.users)
users: id, created_at, timezone, available_hours_default, checkin_reminder_time

-- goals
goals: id, user_id, text, created_at, is_active

-- weekly_commitments
weekly_commitments: id, user_id, goal_id, milestone_text, sessions_per_week,
                    duration_minutes, week_start_date, is_active

-- daily_plans
daily_plans: id, user_id, date, energy_level, available_minutes,
             good_day_plan (jsonb), bad_day_plan (jsonb),
             tradeoff_explanation, behavioral_insights (jsonb),
             active_mode ('good'|'bad'), created_at

-- task_checkins
task_checkins: id, user_id, plan_id, task_id, task_name,
               status ('done'|'partial'|'skipped'), note,
               actual_duration_minutes, created_at

-- prompt_logs (critical — log every AI call)
prompt_logs: id, user_id, prompt_version, model, latency_ms,
             input_tokens, output_tokens, plan_json (jsonb), created_at
```

---

## Anthropic API Patterns

### Structured JSON Output (Standard Pattern)
All Anthropic calls must:
1. Instruct the model to return **only valid JSON, no markdown, no explanation**
2. Validate and parse the response
3. Have a typed expected schema
4. Handle parse failures gracefully

```typescript
// lib/anthropic.ts
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function callClaude(
  systemPrompt: string,
  userPrompt: string,
  timeoutMs = 15000
): Promise<string> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    })
    return (message.content[0] as { type: 'text'; text: string }).text
  } finally {
    clearTimeout(timeout)
  }
}
```

### Prompt Logging (Required for Every Planning Call)
After every `planning/generate` call, insert to `prompt_logs`:
```typescript
await supabase.from('prompt_logs').insert({
  user_id: user.id,
  prompt_version: PROMPT_VERSION, // export const PROMPT_VERSION = 'v1.0' from anthropic.ts
  model: 'claude-sonnet-4-20250514',
  latency_ms: Date.now() - startTime,
  input_tokens: message.usage.input_tokens,
  output_tokens: message.usage.output_tokens,
  plan_json: parsedPlan,
})
```

---

## UI/UX Rules

### Mobile-First Always
- Default CSS = mobile. Use `md:` prefix for desktop overrides.
- Test every component on 390px width (iPhone 14) mentally before writing.
- The Off-Track button must be `fixed bottom-4 left-4 right-4` on mobile — never scroll out of view.

### Loading States
- Every AI call takes 5–15 seconds. Always show a skeleton loader, never a blank screen.
- Use shadcn `Skeleton` component for task card placeholders during generation.
- Disable the "Generate Plan" button while loading to prevent double submissions.

### AI-Generated Content Styling
- All AI-generated text (trade-off explanations, behavioral notes) must use a distinct visual style:
  ```
  bg-blue-50 border border-blue-200 rounded-lg p-4
  ```
- Include a small sparkle or brain icon before AI content to signal it's AI-generated.

### Colors & Design Tokens
- Primary: `blue-600` (#2563EB)
- Off-Track / warning: `amber-500`
- Good Day: `green-600`
- Bad Day: `orange-500`
- Background: `gray-50`
- Card background: `white`

---

## Auth & Routing Rules

### Middleware (`middleware.ts`)
Three routing rules enforced at middleware level:
1. Unauthenticated user hits any protected route → redirect to `/`
2. Authenticated user with no completed onboarding → redirect to `/onboarding`
3. Authenticated user with onboarding done → allow through to requested route

### Onboarding Guard
Check for `weekly_commitments` existence to determine if onboarding is complete. If count = 0, redirect to `/onboarding`. Onboarding cannot be skipped.

---

## Environment Variables

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=          # Public — safe for client
NEXT_PUBLIC_SUPABASE_ANON_KEY=     # Public — safe for client
SUPABASE_SERVICE_ROLE_KEY=         # PRIVATE — server only
ANTHROPIC_API_KEY=                 # PRIVATE — server only
```

Never log or expose `SUPABASE_SERVICE_ROLE_KEY` or `ANTHROPIC_API_KEY`. If you see these referenced in a client component, that is a critical bug — fix it immediately.

---

## Current Build Status

> Update this section as you complete each step.

- [ ] Project scaffolding (Next.js + Tailwind + shadcn + Supabase connection)
- [ ] Auth (Supabase magic link + email/password + middleware redirects)
- [ ] Database schema (all tables created in Supabase SQL editor)
- [ ] Onboarding wizard (3-step + LLM goal translation + manual fallback)
- [ ] Daily plan generation API + Plan view UI
- [ ] Off-Track button (state toggle + Bad Day plan activation)
- [ ] End-of-day check-in flow
- [ ] Trade-off explanation cards
- [ ] Prompt logging (built into /api/planning/generate)
- [ ] Responsive mobile layout (tested on iPhone Safari)
- [ ] Vercel deployment

---

## Common Mistakes to Avoid

- **Don't use `router.push()` from a Server Component** — use `redirect()` instead.
- **Don't call Supabase with the service role key from a client component** — always go through an API route.
- **Don't forget `xml:space="preserve"` isn't a thing here** — but do remember to add `async` to every API route handler.
- **Don't store sensitive state in localStorage** — use Zustand (in-memory) or server-side session.
- **Don't use `useEffect` to fetch data** — use Server Components or React Query for data fetching.
- **Don't let Anthropic JSON parsing fail silently** — always wrap `JSON.parse()` in a try/catch and return a typed error.
- **Don't ship without testing the Off-Track flow end-to-end on mobile** — this is the core differentiator.

---

## How to Work With Me (Claude Code)

- Give me **one focused task at a time** — not "build the whole app."
- Tell me **exactly which file** to create or edit.
- If something is broken, **paste the full error message** — never paraphrase it.
- After I make changes, **test before asking for more changes**.
- If my output doesn't match your expectations, **describe exactly what's wrong** and I'll fix it.
- Update the **Build Status** section above as you complete each item.
