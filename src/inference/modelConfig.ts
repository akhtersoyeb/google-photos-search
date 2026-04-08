export const CLIP_MODEL_ID = "Xenova/clip-vit-base-patch32"
export const CLIP_MODEL_LABEL = "CLIP ViT-B/32"
export const CLIP_EMBEDDING_DIMENSION = 512
export const CLIP_IMAGE_SIZE = 224
export const CLIP_MODEL_OPTIONS = {
  device: "wasm" as const,
  dtype: "q8" as const,
}
export const CLIP_WARMUP_TEXT = "a cinematic photo of a quiet shoreline"
export const DEFAULT_TOP_K = 24
export const ONNX_WASM_PATHS = {
  mjs: "/ort/ort-wasm-simd-threaded.asyncify.mjs",
  wasm: "/ort/ort-wasm-simd-threaded.asyncify.wasm",
}
