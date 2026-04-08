import { ImageIcon, ScanSearch, SearchCheck } from "lucide-react"

import { ImageTile } from "@/components/results/ImageTile"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { ImageRecord } from "@/types/image.types"
import type { SearchQuery, SearchResult } from "@/types/search.types"

type ResultsGridProps = {
  hits: SearchResult[]
  library: ImageRecord[]
  query: SearchQuery
  isSearching: boolean
  error: string | null
}

export function ResultsGrid({
  hits,
  library,
  query,
  isSearching,
  error,
}: ResultsGridProps) {
  const showRankedResults = query.activeMode !== null
  const items = showRankedResults
    ? hits
    : library.map((image) => ({
        id: image.id,
        image,
        score: undefined,
        matchedBy: "text" as const,
      }))

  return (
    <Card className="min-h-[640px] overflow-hidden">
      <CardHeader className="border-b border-border/60 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--card)_82%,transparent),transparent)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge>{showRankedResults ? "Ranked Results" : "Indexed Library"}</Badge>
              {showRankedResults ? (
                <Badge variant="secondary">
                  {query.activeMode === "image" ? "Image Query" : "Text Query"}
                </Badge>
              ) : null}
            </div>
            <CardTitle className="text-2xl">
              {showRankedResults
                ? `Top semantic matches (${hits.length})`
                : `Local library (${library.length})`}
            </CardTitle>
            <CardDescription className="max-w-2xl">
              {showRankedResults
                ? query.activeMode === "image"
                  ? "Results are ranked against the uploaded image embedding."
                  : "Results are ranked against the current text embedding."
                : "Indexed assets stay in the browser, with vectors persisted in IndexedDB between sessions."}
            </CardDescription>
          </div>

          {query.activeMode === "image" && query.imagePreviewDataUrl ? (
            <div className="overflow-hidden rounded-2xl border border-border/70 bg-background/80 p-2">
              <img
                src={query.imagePreviewDataUrl}
                alt="Active image query"
                className="size-18 rounded-xl object-cover"
              />
            </div>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="p-6">
        {error ? (
          <div className="mb-5 rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        ) : null}

        {isSearching ? (
          <div className="mb-5 flex items-center gap-3 rounded-2xl border border-border/70 bg-background/65 px-4 py-3 text-sm text-muted-foreground">
            <ScanSearch className="size-4 animate-pulse text-primary" />
            Running cosine similarity over the browser vector store...
          </div>
        ) : null}

        {!items.length ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center gap-4 rounded-[1.8rem] border border-dashed border-border/80 bg-background/45 px-6 text-center">
            {showRankedResults ? (
              <SearchCheck className="size-10 text-primary" />
            ) : (
              <ImageIcon className="size-10 text-primary" />
            )}
            <div className="space-y-2">
              <p className="text-lg font-medium">
                {showRankedResults
                  ? "No semantic matches yet"
                  : "Your vector library is empty"}
              </p>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                {showRankedResults
                  ? "Try a broader prompt or upload more images so the local embedding space has richer coverage."
                  : "Upload a batch of images to build a client-side semantic index with persistent embeddings."}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {items.map((item) => (
              <ImageTile
                key={item.id}
                image={item.image}
                score={item.score}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
