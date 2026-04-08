import type { ImageRecord } from "@/types/image.types"

export type SearchQueryMode = "text" | "image" | null

export type SearchQuery = {
  activeMode: SearchQueryMode
  text: string
  imageFile: File | null
  imagePreviewDataUrl: string | null
}

export type RankedHit = {
  id: string
  score: number
}

export type SearchResult = {
  id: string
  score: number
  image: ImageRecord
  matchedBy: Exclude<SearchQueryMode, null>
}
