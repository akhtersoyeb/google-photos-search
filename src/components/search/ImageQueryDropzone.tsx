import * as React from "react"
import { ImagePlus, ScanSearch, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

type ImageQueryDropzoneProps = {
  previewDataUrl: string | null
  isBusy: boolean
  onPickImage: (file: File) => void
  onClear: () => void
}

export function ImageQueryDropzone({
  previewDataUrl,
  isBusy,
  onPickImage,
  onClear,
}: ImageQueryDropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = React.useState(false)

  const handleFiles = React.useCallback(
    (fileList: FileList | null) => {
      const file = fileList?.[0]
      if (!file) {
        return
      }

      onPickImage(file)
    },
    [onPickImage]
  )

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-4">
        <Badge variant="secondary" className="w-fit">
          Image Search
        </Badge>
        <CardTitle className="text-xl">Query by image example</CardTitle>
        <CardDescription>
          Drop a reference image to embed it in the same CLIP space as your
          indexed library.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <input
          ref={inputRef}
          type="file"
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
          className={`group flex w-full flex-col gap-4 rounded-[1.4rem] border border-dashed px-5 py-6 text-left transition ${
            isDragging
              ? "border-primary/60 bg-primary/8"
              : "border-border/80 bg-background/55 hover:border-primary/40 hover:bg-background/75"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-border/80 bg-card/90 p-3">
              <ImagePlus className="size-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">Drag an image query here</p>
              <p className="text-sm text-muted-foreground">
                PNG, JPG, WebP, GIF, HEIC
              </p>
            </div>
          </div>

          {previewDataUrl ? (
            <div className="grid gap-3 rounded-[1.25rem] border border-border/70 bg-card/80 p-3 sm:grid-cols-[120px,1fr]">
              <div className="overflow-hidden rounded-xl border border-border/70 bg-muted">
                <img
                  src={previewDataUrl}
                  alt="Current image query"
                  className="aspect-square h-full w-full object-cover"
                />
              </div>
              <div className="flex min-w-0 flex-col justify-between gap-3">
                <div>
                  <p className="font-medium">Image query ready</p>
                  <p className="text-sm text-muted-foreground">
                    The worker will encode this on-demand and compare it to the
                    normalized vector store.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={(event) => {
                      event.stopPropagation()
                      inputRef.current?.click()
                    }}
                    size="sm"
                    variant="outline"
                    disabled={isBusy}
                  >
                    <ScanSearch className="size-4" />
                    Replace
                  </Button>
                  <Button
                    onClick={(event) => {
                      event.stopPropagation()
                      onClear()
                    }}
                    size="sm"
                    variant="ghost"
                  >
                    <Trash2 className="size-4" />
                    Clear
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm leading-relaxed text-muted-foreground">
              Best for “find more like this” flows. The query never leaves the
              browser.
            </p>
          )}
        </button>
      </CardContent>
    </Card>
  )
}
