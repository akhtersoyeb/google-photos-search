import type { ImageRecord } from "@/types/image.types"

export const SEARCH_DB_NAME = "browser-semantic-search"
export const SEARCH_DB_VERSION = 1

export const DB_STORES = {
  embeddings: "embeddings",
  metadata: "metadata",
  modelCache: "model_cache",
} as const

export type DbStoreName = (typeof DB_STORES)[keyof typeof DB_STORES]

export type EmbeddingRecord = {
  id: string
  vector: ArrayBuffer
  dimensions: number
  normalized: boolean
  createdAt: number
  updatedAt: number
}

export type MetadataRecord = ImageRecord & {
  blob: Blob
}

export type ModelCacheRecord = {
  key: string
  body: ArrayBuffer
  headers: [string, string][]
  status: number
  statusText: string
  updatedAt: number
  byteLength: number
  contentType: string | null
}
