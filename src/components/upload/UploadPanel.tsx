import * as React from "react"
import { FolderUp, Images, Layers3 } from "lucide-react"

import { UploadProgress } from "@/components/upload/UploadProgress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { ImageRecord } from "@/types/image.types"
import type { UploadState } from "@/store/store.types"

type UploadPanelProps = {
  upload: UploadState
  indexedCount: number
  recentImages: ImageRecord[]
  onUpload: (files: File[]) => void
}

export function UploadPanel({
  upload,
  indexedCount,
  recentImages,
  onUpload,
}: UploadPanelProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = React.useState(false)

  const handleFiles = React.useCallback(
    (fileList: FileList | null) => {
      if (!fileList?.length) {
        return
      }

      onUpload(Array.from(fileList))
    },
    [onUpload]
  )

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-2">
            <Badge variant="secondary" className="w-fit">
              Batch Ingestion
            </Badge>
            <CardTitle className="text-xl">Build the browser vector store</CardTitle>
          </div>
          <div className="rounded-full border border-border/70 bg-background/75 px-3 py-1 text-xs text-muted-foreground">
            {indexedCount} vectors
          </div>
        </div>
        <CardDescription>
          Queue files, encode them sequentially in the worker, normalize, and
          persist into IndexedDB.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(event) => handleFiles(event.target.files)}
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragEnter={() => setIsDragging(true)}
          onDragOver={(event) => {
            event.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setIsDragging(false)
            handleFiles(event.dataTransfer.files)
          }}
          className={`w-full rounded-[1.5rem] border border-dashed px-5 py-6 text-left transition ${
            isDragging
              ? "border-primary/60 bg-primary/8"
              : "border-border/80 bg-background/55 hover:border-primary/35 hover:bg-background/80"
          }`}
        >
          <div className="flex items-start gap-4">
            <div className="rounded-2xl border border-border/70 bg-card/90 p-3">
              <FolderUp className="size-5 text-primary" />
            </div>
            <div className="space-y-2">
              <p className="font-medium">Drop a folder selection of images</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Each asset is encoded off the main thread, normalized once, and
                stored locally for future sessions.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={(event) => {
                  event.stopPropagation()
                  inputRef.current?.click()
                }}
              >
                <Images className="size-4" />
                Choose Images
              </Button>
            </div>
          </div>
        </button>

        {upload.isUploading ? <UploadProgress upload={upload} /> : null}

        {upload.errors.length > 0 ? (
          <div className="rounded-[1.2rem] border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {upload.errors.join(" ")}
          </div>
        ) : null}

        {recentImages.length > 0 ? (
          <div className="space-y-3 rounded-[1.25rem] border border-border/70 bg-background/55 p-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Layers3 className="size-4 text-primary" />
              Recent embeddings
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {recentImages.map((image) => (
                <div
                  key={image.id}
                  className="overflow-hidden rounded-xl border border-border/70 bg-card/85"
                >
                  <img
                    src={image.previewDataUrl}
                    alt={image.filename}
                    className="aspect-square w-full object-cover"
                  />
                  <div className="p-2.5 text-xs text-muted-foreground">
                    <p className="truncate font-medium text-foreground">
                      {image.filename}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
