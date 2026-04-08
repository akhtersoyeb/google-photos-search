import type {
  WorkerErrorResponse,
  WorkerProgressResponse,
  WorkerReadyResponse,
  WorkerRequest,
  WorkerResponse,
  WorkerVectorResponse,
} from "@/workers/worker.types"

type WorkerEvent =
  | WorkerProgressResponse
  | WorkerReadyResponse
  | WorkerErrorResponse

type PendingRequest = {
  resolve: (value: Float32Array | void) => void
  reject: (reason?: unknown) => void
}

function toErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message
  }

  return "The inference worker crashed."
}

export class InferenceWorkerBridge {
  #worker: Worker
  #pending = new Map<string, PendingRequest>()
  #onEvent?: (event: WorkerEvent) => void
  #initPromise: Promise<void> | null = null

  constructor(options?: { onEvent?: (event: WorkerEvent) => void }) {
    this.#worker = new Worker(new URL("./inference.worker.ts", import.meta.url), {
      type: "module",
    })
    this.#onEvent = options?.onEvent
    this.#worker.addEventListener("message", this.#handleMessage)
    this.#worker.addEventListener("error", this.#handleError)
  }

  #handleError = (event: ErrorEvent) => {
    const message = event.message || "The inference worker terminated unexpectedly."

    for (const pending of this.#pending.values()) {
      pending.reject(new Error(message))
    }

    this.#pending.clear()
    this.#initPromise = null
    this.#onEvent?.({
      type: "ERROR",
      message,
    })
  }

  #handleMessage = (event: MessageEvent<WorkerResponse>) => {
    const message = event.data

    switch (message.type) {
      case "MODEL_PROGRESS":
        this.#onEvent?.(message)
        break

      case "MODEL_READY": {
        const pending = this.#pending.get(message.requestId)
        if (pending) {
          pending.resolve()
          this.#pending.delete(message.requestId)
        }

        this.#onEvent?.(message)
        break
      }

      case "TEXT_ENCODED":
      case "IMAGE_ENCODED":
        this.#resolveVector(message)
        break

      case "ERROR":
        if (message.requestId) {
          const pending = this.#pending.get(message.requestId)

          if (pending) {
            pending.reject(new Error(message.message))
            this.#pending.delete(message.requestId)
            break
          }
        }

        this.#onEvent?.(message)
        break
    }
  }

  #resolveVector(message: WorkerVectorResponse) {
    const pending = this.#pending.get(message.requestId)

    if (!pending) {
      return
    }

    const vector = new Float32Array(message.buffer, 0, message.length)
    pending.resolve(vector)
    this.#pending.delete(message.requestId)
  }

  #postRequest<T extends Float32Array | void>(request: WorkerRequest) {
    return new Promise<T>((resolve, reject) => {
      this.#pending.set(request.requestId, {
        resolve: (value) => resolve(value as T),
        reject,
      })

      this.#worker.postMessage(request)
    }).catch((error) => {
      throw new Error(toErrorMessage(error))
    })
  }

  init() {
    if (this.#initPromise) {
      return this.#initPromise
    }

    const requestId = crypto.randomUUID()
    this.#initPromise = this.#postRequest<void>({
      type: "INIT_MODEL",
      requestId,
    }).catch((error) => {
      this.#initPromise = null
      throw error
    })

    return this.#initPromise
  }

  async encodeText(text: string) {
    await this.init()

    return this.#postRequest<Float32Array>({
      type: "ENCODE_TEXT",
      requestId: crypto.randomUUID(),
      text,
    })
  }

  async encodeImage(file: Blob) {
    await this.init()

    return this.#postRequest<Float32Array>({
      type: "ENCODE_IMAGE",
      requestId: crypto.randomUUID(),
      file,
    })
  }

  dispose() {
    for (const pending of this.#pending.values()) {
      pending.reject(new Error("The inference worker was disposed."))
    }

    this.#pending.clear()
    this.#worker.terminate()
    this.#initPromise = null
  }
}
