import type { ImageRecord } from "@/types/image.types"
import type {
  ModelLifecycleStatus,
  ModelProgressFile,
  ModelStatusSnapshot,
} from "@/types/model.types"
import type { SearchQuery, SearchQueryMode, SearchResult } from "@/types/search.types"

export type QueryState = SearchQuery

export type ResultsState = {
  hits: SearchResult[]
  totalIndexed: number
  topK: number
  isSearching: boolean
  lastQueryMode: SearchQueryMode
  error: string | null
}

export type UploadState = {
  isUploading: boolean
  total: number
  processed: number
  skipped: number
  currentFileName: string | null
  errors: string[]
}

export type SearchAppState = {
  query: QueryState
  results: ResultsState
  model: ModelStatusSnapshot
  library: ImageRecord[]
  upload: UploadState
  hydrated: boolean
}

export type ModelProgressPayload = {
  status: ModelLifecycleStatus
  message: string
  progress: number
  files: Record<string, ModelProgressFile>
  modelId: string
  sharedArrayBuffer: boolean
}
