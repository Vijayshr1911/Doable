# Doable — 1-Day Sprint Prompts
# Copy each prompt directly from this file into Claude Code or v0.
# Open this file in VS Code alongside the Sprint Guide.

---

## STEP 1 — Claude Code: Project Setup

Paste this into Claude Code after copying CLAUDE.md into your project root.

```
You have the project context from CLAUDE.md. Set up the Doable Next.js
project now. Do all of the following:

1. Initialize a new Next.js 14 project with App Router and TypeScript
   in the current directory (npx create-next-app@14 . --typescript
   --tailwind --app --no-src-dir --import-alias "@/*")

2. Install and configure shadcn/ui. Add these components: button, card,
   badge, textarea, input, select, skeleton, separator.

3. Install the Anthropic SDK: npm install @anthropic-ai/sdk

4. Create this folder structure (empty files are fine for now):
   - app/page.tsx
   - app/api/plan/generate/route.ts
   - components/PlanForm.tsx
   - components/PlanView.tsx
   - components/TaskCard.tsx
   - lib/types.ts

5. In lib/types.ts, add the Task and DailyPlan TypeScript interfaces
   from CLAUDE.md.

6. Create a .env.local file with:
   ANTHROPIC_API_KEY=your_key_here

7. Create a .env.example with the same keys but empty values.
   Add .env.local to .gitignore (so your API key never goes to GitHub).

Confirm the app runs with: npm run dev
```

---

## STEP 2 — v0: UI Generation

Go to v0.dev, start a new project, and paste this prompt.

```
Build a single-page daily planning app called Doable. Use Next.js,
Tailwind CSS, and shadcn/ui. The page has two sections:

SECTION 1 — PLANNING FORM (shown first, before plan is generated):
- App name "Doable" as a header with tagline "Your AI daily planner"
- A textarea: "What are your goals this week?" (placeholder: "e.g. Finish
  project proposal, Go to gym 3x, Read 30 min daily")
- An energy selector: three large tap targets labeled Low / Medium / High
  with emoji (😴 / 😐 / ⚡). Selected state uses a filled blue style.
- A number input: "Available hours today" (default 4, min 1, max 12)
- A "Generate My Plan" button (full width, solid blue, large)
- A loading skeleton state (3 card placeholders) shown while generating

SECTION 2 — PLAN VIEW (shown after plan is generated, replaces form):
- Header showing "Your Good Day Plan" or "Your Bad Day Plan" depending
  on mode, with a refresh icon to regenerate
- A list of task cards. Each card shows:
    - Task name (bold)
    - Duration badge (e.g. "45 min")
    - Goal tag badge (light blue, smaller)
    - Energy dot indicator (red=high, yellow=medium, green=low)
- A "Trade-off Explanation" card with a light blue background, a small
  sparkle/AI icon, and 2-3 lines of italic text
- A sticky button at the bottom of the screen (on mobile): "I'm Off Track"
  in orange/amber color. When tapped, it changes the header to
  "Your Bad Day Plan", dims all task cards except the first one (which
  gets a bold border), and the button changes to "Back on Track" in green.

Design: Clean, minimal, mobile-first. Default = mobile layout.
Desktop: content max-width 480px centered. Use lots of white space.
The Off-Track button must always be visible — sticky bottom on mobile.
```

---

## STEP 3 — Claude Code: API Integration

Paste this into Claude Code after copying the v0 UI into your project.

```
In app/api/plan/generate/route.ts, create a POST endpoint that:

1. Accepts a JSON body: { goals: string, energyLevel: 'low'|'medium'|'high',
   availableHours: number }

2. Calls the Anthropic API using claude-sonnet-4-20250514 with these prompts:

   SYSTEM: You are Doable, an AI daily planning agent for busy
   professionals. Generate realistic daily plans. Output ONLY valid JSON —
   no explanation, no markdown, no code blocks. Just the raw JSON object.

   USER: Create a daily plan for this person:
   Goals this week: {goals}
   Energy level today: {energyLevel}
   Available hours: {availableHours}

   Generate two plans. Good Day Plan = ambitious but realistic for
   available time. Bad Day Plan = minimum viable tasks to maintain
   momentum (2-3 tasks max, under 90 min total).

   Return EXACTLY this JSON structure:
   {
     "good_day_plan": {
       "tasks": [
         { "id": "1", "name": "specific actionable task",
           "duration_minutes": 45, "goal_tag": "short label",
           "energy_required": "high" }
       ]
     },
     "bad_day_plan": {
       "tasks": [
         { "id": "1", "name": "most important task only",
           "duration_minutes": 30, "goal_tag": "short label",
           "energy_required": "low" }
       ]
     },
     "tradeoff_explanation": "2-3 sentences explaining what was
     prioritized and what was left out and why. Make it feel personal."
   }

   Rules: Total good_day_plan duration must not exceed {availableHours}
   hours. Tasks must be specific, not vague. Match intensity to energy level.

3. Parse the JSON response. Return it as the API response.
   Handle errors gracefully — return a 500 with an error message if
   the Anthropic call fails.

4. The ANTHROPIC_API_KEY must only be read server-side from process.env.
   Never expose it to the client.

Then update app/page.tsx (or the relevant component) to:
- On form submit, call POST /api/plan/generate with the form values
- Show a loading skeleton while waiting
- On success, display the PlanView with the returned good_day_plan,
  bad_day_plan, and tradeoff_explanation
- On error, show a user-friendly error message
```

---

## STEP 4 — Prompt Iteration Fixes (copy whichever you need)

If tasks are too vague:
```
The tasks being generated are too vague (e.g. "work on project").
Update the planning prompt to add this rule: every task must include
a specific deliverable, not just an activity. For example, instead of
"work on presentation" it should say "draft the first 3 slides of the
Q2 board presentation".
```

If the bad day plan has too many tasks:
```
The bad day plan is generating too many tasks. Update the planning
prompt to add a hard constraint: bad day plan must have exactly 1-2
tasks, with a maximum total duration of 60 minutes.
```

If the tradeoff explanation feels generic:
```
The tradeoff_explanation feels generic. Update the prompt to add:
the explanation must reference the specific goals the user entered
by name, and explain the exact reasoning for what was left out.
It should feel like a coach who knows the user's priorities, not
a generic productivity tip.
```

If energy level is being ignored:
```
The plan is not respecting the energy level properly. Update the
prompt to emphasize: low energy = admin and shallow tasks only,
no deep creative or cognitively demanding work. High energy =
prioritize the hardest, most important task first.
```

---

## STEP 5 — Claude Code: Prepare for Deployment

```
1. Ensure there is a .env.example file listing all required environment
   variable names with empty values (no actual keys).
2. Ensure .env.local is in .gitignore so API keys never go to GitHub.
3. Add a vercel.json if needed for Next.js 14 App Router deployment.
4. List all environment variables I need to add in the Vercel dashboard.
```

---

## GENERAL — Bug Fix Template

When something breaks, paste this structure into Claude Code:

```
I have an error. Here is the full error message:

[PASTE FULL ERROR HERE — do not paraphrase]

This happened when I [describe what you did, e.g. "clicked Generate Plan"
/ "opened the page on my phone" / "ran npm run dev"].

Please fix it.
```

---

## GENERAL — Mobile Layout Fix Template

```
The layout looks broken on mobile. Here is what's wrong:

[Describe exactly what you see, e.g. "The Off-Track button is not
sticking to the bottom — it scrolls with the page" / "The task cards
are overflowing off the right edge of the screen on iPhone"]

Please fix it to work correctly on a 390px wide screen (iPhone 14).
```
