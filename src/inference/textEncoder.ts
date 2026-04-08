import { CLIPTextModelWithProjection } from "@huggingface/transformers"

import { CLIP_MODEL_ID, CLIP_MODEL_OPTIONS } from "@/inference/modelConfig"
import { tokenizeText, type ClipTokenizer } from "@/inference/tokenizer"
import type { TransformersProgressInfo } from "@/workers/worker.types"

export type ClipTextModel = Awaited<
  ReturnType<typeof CLIPTextModelWithProjection.from_pretrained>
>

export function loadClipTextModel(
  progressCallback?: (info: TransformersProgressInfo) => void
) {
  return CLIPTextModelWithProjection.from_pretrained(CLIP_MODEL_ID, {
    ...CLIP_MODEL_OPTIONS,
    progress_callback: progressCallback,
  })
}

export async function encodeText(
  model: ClipTextModel,
  tokenizer: ClipTokenizer,
  text: string
) {
  const inputs = tokenizeText(tokenizer, text)
  const outputs = await model(inputs)

  return new Float32Array(outputs.text_embeds.data)
}
