import {
  AutoProcessor,
  CLIPVisionModelWithProjection,
  RawImage,
} from "@huggingface/transformers"

import { CLIP_MODEL_ID, CLIP_MODEL_OPTIONS } from "@/inference/modelConfig"
import type { TransformersProgressInfo } from "@/workers/worker.types"

export type ClipProcessor = Awaited<
  ReturnType<typeof AutoProcessor.from_pretrained>
>

export type ClipImageModel = Awaited<
  ReturnType<typeof CLIPVisionModelWithProjection.from_pretrained>
>

export function loadClipProcessor(
  progressCallback?: (info: TransformersProgressInfo) => void
) {
  return AutoProcessor.from_pretrained(CLIP_MODEL_ID, {
    progress_callback: progressCallback,
  })
}

export function loadClipImageModel(
  progressCallback?: (info: TransformersProgressInfo) => void
) {
  return CLIPVisionModelWithProjection.from_pretrained(CLIP_MODEL_ID, {
    ...CLIP_MODEL_OPTIONS,
    progress_callback: progressCallback,
  })
}

export async function encodeImage(
  model: ClipImageModel,
  processor: ClipProcessor,
  imageBlob: Blob
) {
  const rawImage = await RawImage.read(imageBlob)
  const inputs = await processor(rawImage)
  const outputs = await model(inputs)

  return new Float32Array(outputs.image_embeds.data)
}
