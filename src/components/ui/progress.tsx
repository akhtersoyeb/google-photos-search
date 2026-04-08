import { cn } from "@/lib/utils"

function Progress({
  className,
  value = 0,
}: {
  className?: string
  value?: number
}) {
  return (
    <div
      className={cn(
        "h-2.5 w-full overflow-hidden rounded-full bg-muted/70",
        className
      )}
      aria-hidden="true"
    >
      <div
        className="h-full rounded-full bg-[linear-gradient(90deg,color-mix(in_oklab,var(--primary)_82%,white),color-mix(in_oklab,var(--primary)_62%,var(--accent)))] transition-[width] duration-300 ease-out"
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  )
}

export { Progress }
