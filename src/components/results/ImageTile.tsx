import type { ImageRecord } from "@/types/image.types"
import { ScoreBadge } from "@/components/results/ScoreBadge"
import { Card } from "@/components/ui/card"

function formatBytes(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function ImageTile({
  image,
  score,
}: {
  image: ImageRecord
  score?: number
}) {
  return (
    <Card className="group overflow-hidden border-border/60 bg-card/85 transition-transform duration-300 hover:-translate-y-1">
      <div className="relative overflow-hidden border-b border-border/60 bg-muted/40">
        <img
          src={image.previewDataUrl}
          alt={image.filename}
          className="aspect-square h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute top-3 left-3">
          <ScoreBadge score={score} />
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div className="space-y-1">
          <p className="truncate font-medium">{image.filename}</p>
          <p className="text-sm text-muted-foreground">
            {formatBytes(image.size)}
            {image.width && image.height
              ? ` • ${image.width}×${image.height}`
              : ""}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          <span>{image.mimeType.replace("image/", "")}</span>
          <span>{image.source}</span>
        </div>
      </div>
    </Card>
  )
}
