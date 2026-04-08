import { Search, Sparkles, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import type { SearchBarProps } from "@/components/search/SearchBar.types"

export function SearchBar({
  value,
  indexedCount,
  isBusy,
  onChange,
  onSearch,
  onClear,
}: SearchBarProps) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-2">
            <Badge className="w-fit">Text Search</Badge>
            <CardTitle className="text-xl">Semantic prompt search</CardTitle>
          </div>
          <div className="rounded-full border border-border/70 bg-background/70 px-3 py-1 text-xs text-muted-foreground">
            {indexedCount} indexed
          </div>
        </div>
        <CardDescription>
          Query your local image library with natural language, then rank with
          cosine similarity in the browser.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault()
                onSearch()
              }
            }}
            placeholder="Find golden-hour portraits, matte ceramics, mountain roads..."
            className="h-13 pl-10 pr-10 text-[15px]"
          />
          {value ? (
            <button
              type="button"
              onClick={onClear}
              className="absolute top-1/2 right-3.5 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Clear text query"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={onSearch}
            disabled={isBusy || !value.trim()}
            className="h-11 rounded-xl px-4"
          >
            <Sparkles className="size-4" />
            Rank Results
          </Button>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Embeddings are normalized once, so retrieval is a cheap dot product
            across the browser vector store.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
