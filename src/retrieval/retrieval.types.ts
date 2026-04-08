export type EmbeddingCandidate = {
  id: string
  vector: Float32Array
}

export type BatchIngestionProgress = {
  total: number
  completed: number
  skipped: number
  currentFileName: string | null
}
