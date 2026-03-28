export function PlanSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Generating your plan">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="rounded-2xl border border-border bg-card p-4 flex flex-col gap-3 animate-pulse"
        >
          {/* Title row */}
          <div className="flex items-start justify-between gap-3">
            <div className="h-4 bg-muted rounded-full flex-1" />
            <div className="w-2.5 h-2.5 rounded-full bg-muted mt-1 shrink-0" />
          </div>
          {/* Badges row */}
          <div className="flex items-center gap-2">
            <div className="h-5 w-16 bg-muted rounded-full" />
            <div className="h-5 w-24 bg-muted rounded-full" />
          </div>
        </div>
      ))}
    </div>
  )
}
