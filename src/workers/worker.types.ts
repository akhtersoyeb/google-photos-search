export type WorkerProgressFiles = Record<
  string,
  {
    loaded: number
    total: number
  }
>

export type TransformersProgressInfo = {
  status:
    | "initiate"
    | "download"
    | "progress"
    | "progress_total"
    | "done"
    | "ready"
  name?: string
  file?: string
  progress?: number
  loaded?: number
  total?: number
  task?: string
  model?: string
  files?: WorkerProgressFiles
}

export type WorkerRequest =
  | {
      type: "INIT_MODEL"
      requestId: string
    }
  | {
      type: "ENCODE_TEXT"
      requestId: string
      text: string
    }
  | {
      type: "ENCODE_IMAGE"
      requestId: string
      file: Blob
    }

export type WorkerProgressResponse = {
  type: "MODEL_PROGRESS"
  requestId?: string
  progress: number
  message: string
  files: WorkerProgressFiles
  phase: "download" | "warmup" | "ready"
  modelId: string
  sharedArrayBuffer: boolean
}

export type WorkerReadyResponse = {
  type: "MODEL_READY"
  requestId: string
  modelId: string
  sharedArrayBuffer: boolean
}

export type WorkerVectorResponse = {
  type: "TEXT_ENCODED" | "IMAGE_ENCODED"
  requestId: string
  buffer: ArrayBuffer | SharedArrayBuffer
  length: number
  shared: boolean
}

export type WorkerErrorResponse = {
  type: "ERROR"
  requestId?: string
  message: string
}

export type WorkerResponse =
  | WorkerProgressResponse
  | WorkerReadyResponse
  | WorkerVectorResponse
  | WorkerErrorResponse
