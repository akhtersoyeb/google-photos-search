import { LogLevel, env } from "@huggingface/transformers"

import { createIndexedModelCache } from "@/db/modelCacheStore"
import {
  CLIP_IMAGE_SIZE,
  CLIP_MODEL_ID,
  CLIP_WARMUP_TEXT,
  ONNX_WASM_PATHS,
} from "@/inference/modelConfig"
import {
  encodeImage,
  loadClipImageModel,
  loadClipProcessor,
  type ClipImageModel,
  type ClipProcessor,
} from "@/inference/imageEncoder"
import {
  encodeText,
  loadClipTextModel,
  type ClipTextModel,
} from "@/inference/textEncoder"
import {
  loadClipTokenizer,
  type ClipTokenizer,
} from "@/inference/tokenizer"
import type { TransformersProgressInfo } from "@/workers/worker.types"

type ClipRuntime = {
  tokenizer: ClipTokenizer
  processor: ClipProcessor
  textModel: ClipTextModel
  imageModel: ClipImageModel
}

let clipRuntimePromise: Promise<ClipRuntime> | null = null

function configureTransformersEnvironment() {
  const mutableOnnxBackend = env.backends.onnx as {
    wasm?: NonNullable<(typeof env.backends.onnx)["wasm"]>
  }

  env.allowLocalModels = false
  env.allowRemoteModels = true
  env.useBrowserCache = false
  env.useCustomCache = true
  env.customCache = createIndexedModelCache()
  env.logLevel = LogLevel.ERROR
  mutableOnnxBackend.wasm ??= {}
  mutableOnnxBackend.wasm.wasmPaths = ONNX_WASM_PATHS
  mutableOnnxBackend.wasm.proxy = false
}

async function createWarmupImage() {
  const canvas = new OffscreenCanvas(CLIP_IMAGE_SIZE, CLIP_IMAGE_SIZE)
  const context = canvas.getContext("2d")

  if (!context) {
    throw new Error("OffscreenCanvas 2D context is unavailable.")
  }

  context.fillStyle = "#d8ede7"
  context.fillRect(0, 0, CLIP_IMAGE_SIZE, CLIP_IMAGE_SIZE)
  context.fillStyle = "#10463f"
  context.fillRect(40, 40, 144, 144)
  context.fillStyle = "#f1a34a"
  context.beginPath()
  context.arc(164, 62, 22, 0, Math.PI * 2)
  context.fill()

  return canvas.convertToBlob({ type: "image/png" })
}

async function warmupClipRuntime(runtime: ClipRuntime) {
  const warmupImage = await createWarmupImage()

  await Promise.all([
    encodeText(runtime.textModel, runtime.tokenizer, CLIP_WARMUP_TEXT),
    encodeImage(runtime.imageModel, runtime.processor, warmupImage),
  ])
}

export function getClipRuntime(
  progressCallback?: (info: TransformersProgressInfo) => void
) {
  if (!clipRuntimePromise) {
    configureTransformersEnvironment()

    clipRuntimePromise = Promise.all([
      loadClipTokenizer(progressCallback),
      loadClipProcessor(progressCallback),
      loadClipTextModel(progressCallback),
      loadClipImageModel(progressCallback),
    ])
      .then(async ([tokenizer, processor, textModel, imageModel]) => {
        const runtime = {
          tokenizer,
          processor,
          textModel,
          imageModel,
        } satisfies ClipRuntime

        await warmupClipRuntime(runtime)
        return runtime
      })
      .catch((error) => {
        clipRuntimePromise = null
        throw error
      })
  }

  return clipRuntimePromise
}

export async function encodeTextEmbedding(text: string) {
  const runtime = await getClipRuntime()
  return encodeText(runtime.textModel, runtime.tokenizer, text)
}

export async function encodeImageEmbedding(imageBlob: Blob) {
  const runtime = await getClipRuntime()
  return encodeImage(runtime.imageModel, runtime.processor, imageBlob)
}

export function getSharedArrayBufferSupport() {
  return typeof SharedArrayBuffer !== "undefined"
}

export { CLIP_MODEL_ID }
