/// <reference lib="webworker" />

import {
  CLIP_MODEL_ID,
  encodeImageEmbedding,
  encodeTextEmbedding,
  getClipRuntime,
  getSharedArrayBufferSupport,
} from "@/inference/clipModel"
import type {
  TransformersProgressInfo,
  WorkerProgressFiles,
  WorkerRequest,
  WorkerResponse,
} from "@/workers/worker.types"

const workerScope = self as DedicatedWorkerGlobalScope

function toErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message
  }

  return "An unexpected inference error occurred."
}

function postWorkerMessage(message: WorkerResponse, transfer?: Transferable[]) {
  if (transfer) {
    workerScope.postMessage(message, transfer)
    return
  }

  workerScope.postMessage(message)
}

function progressFilesFromInfo(info: TransformersProgressInfo): WorkerProgressFiles {
  if (info.files) {
    return info.files
  }

  if (info.file) {
    return {
      [info.file]: {
        loaded: info.loaded ?? 0,
        total: info.total ?? 0,
      },
    }
  }

  return {}
}

function progressMessageFromInfo(info: TransformersProgressInfo) {
  switch (info.status) {
    case "initiate":
      return `Preparing ${info.file ?? "model asset"}`

    case "download":
      return `Downloading ${info.file ?? "model asset"}`

    case "done":
      return `Cached ${info.file ?? "model asset"}`

    case "ready":
      return `${info.model ?? CLIP_MODEL_ID} is ready`

    default:
      return "Streaming ONNX weights into the browser cache"
  }
}

function emitModelProgress(
  info: TransformersProgressInfo,
  phase: "download" | "warmup" | "ready" = "download"
) {
  const loaded = info.loaded ?? 0
  const total = info.total ?? 0
  const progress =
    info.progress ??
    (total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0)

  postWorkerMessage({
    type: "MODEL_PROGRESS",
    progress,
    message: progressMessageFromInfo(info),
    files: progressFilesFromInfo(info),
    phase,
    modelId: CLIP_MODEL_ID,
    sharedArrayBuffer: getSharedArrayBufferSupport(),
  })
}

function packVector(vector: Float32Array) {
  const shared = getSharedArrayBufferSupport()

  if (shared) {
    const buffer = new SharedArrayBuffer(vector.byteLength)
    new Float32Array(buffer).set(vector)

    return {
      buffer,
      transfer: undefined,
      shared,
    }
  }

  const buffer = new ArrayBuffer(vector.byteLength)
  new Float32Array(buffer).set(vector)

  return {
    buffer,
    transfer: [buffer] satisfies Transferable[],
    shared,
  }
}

async function initializeModel(requestId: string) {
  emitModelProgress(
    {
      status: "progress",
      progress: 2,
    },
    "download"
  )

  await getClipRuntime((info) => emitModelProgress(info, "download"))

  emitModelProgress(
    {
      status: "progress",
      progress: 100,
    },
    "warmup"
  )

  postWorkerMessage({
    type: "MODEL_READY",
    requestId,
    modelId: CLIP_MODEL_ID,
    sharedArrayBuffer: getSharedArrayBufferSupport(),
  })
}

async function encodeText(requestId: string, text: string) {
  const vector = await encodeTextEmbedding(text)
  const payload = packVector(vector)

  postWorkerMessage(
    {
      type: "TEXT_ENCODED",
      requestId,
      buffer: payload.buffer,
      length: vector.length,
      shared: payload.shared,
    },
    payload.transfer
  )
}

async function encodeImage(requestId: string, file: Blob) {
  const vector = await encodeImageEmbedding(file)
  const payload = packVector(vector)

  postWorkerMessage(
    {
      type: "IMAGE_ENCODED",
      requestId,
      buffer: payload.buffer,
      length: vector.length,
      shared: payload.shared,
    },
    payload.transfer
  )
}

workerScope.addEventListener("message", (event: MessageEvent<WorkerRequest>) => {
  void (async () => {
    try {
      const request = event.data

      switch (request.type) {
        case "INIT_MODEL":
          await initializeModel(request.requestId)
          break

        case "ENCODE_TEXT":
          await encodeText(request.requestId, request.text)
          break

        case "ENCODE_IMAGE":
          await encodeImage(request.requestId, request.file)
          break
      }
    } catch (error) {
      const requestId = event.data.requestId

      postWorkerMessage({
        type: "ERROR",
        requestId,
        message: toErrorMessage(error),
      })
    }
  })()
})
