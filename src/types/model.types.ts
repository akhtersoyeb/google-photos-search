export type EmbeddingVector = Float32Array

export type ModelLifecycleStatus = "idle" | "loading" | "ready" | "error"

export type ModelProgressFile = {
  loaded: number
  total: number
}

export type ModelStatusSnapshot = {
  status: ModelLifecycleStatus
  message: string
  progress: number
  files: Record<string, ModelProgressFile>
  modelId: string
  device: "wasm"
  sharedArrayBuffer: boolean
  lastUpdatedAt: number | null
  error: string | null
}
