import { UploadCloud } from "lucide-react"

import { Progress } from "@/components/ui/progress"
import type { UploadState } from "@/store/store.types"

type UploadProgressProps = {
  upload: UploadState
}

export function UploadProgress({ upload }: UploadProgressProps) {
  const progress =
    upload.total > 0 ? (upload.processed / upload.total) * 100 : 0

  return (
    <div className="space-y-3 rounded-[1.25rem] border border-border/70 bg-background/55 p-4">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl border border-border/70 bg-card/90 p-2">
          <UploadCloud className="size-4 text-primary" />
        </div>
        <div className="min-w-0">
          <p className="font-medium">
            {upload.processed}/{upload.total} processed
          </p>
          <p className="truncate text-sm text-muted-foreground">
            {upload.currentFileName
              ? `Encoding ${upload.currentFileName}`
              : "Waiting for batch ingestion"}
          </p>
        </div>
      </div>
      <Progress value={progress} />
      {upload.skipped > 0 ? (
        <p className="text-xs text-muted-foreground">
          Skipped {upload.skipped} duplicate file
          {upload.skipped > 1 ? "s" : ""}.
        </p>
      ) : null}
    </div>
  )
}
