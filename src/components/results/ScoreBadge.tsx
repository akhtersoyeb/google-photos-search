import { Badge } from "@/components/ui/badge"

export function ScoreBadge({ score }: { score?: number }) {
  if (typeof score !== "number") {
    return <Badge variant="secondary">Indexed</Badge>
  }

  return (
    <Badge className="bg-background/88 text-foreground shadow-sm backdrop-blur-sm">
      {(score * 100).toFixed(1)}% match
    </Badge>
  )
}
