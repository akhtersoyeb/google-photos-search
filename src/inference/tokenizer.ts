import { AutoTokenizer } from "@huggingface/transformers"

import { CLIP_MODEL_ID } from "@/inference/modelConfig"
import type { TransformersProgressInfo } from "@/workers/worker.types"

export type ClipTokenizer = Awaited<
  ReturnType<typeof AutoTokenizer.from_pretrained>
>

export function loadClipTokenizer(
  progressCallback?: (info: TransformersProgressInfo) => void
) {
  return AutoTokenizer.from_pretrained(CLIP_MODEL_ID, {
    progress_callback: progressCallback,
  })
}

export function tokenizeText(tokenizer: ClipTokenizer, text: string) {
  return tokenizer([text], {
    padding: true,
    truncation: true,
  })
}
