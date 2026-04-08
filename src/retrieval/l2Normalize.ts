import { magnitude } from "@/utils/arrayMath"

export function l2Normalize(vector: Float32Array) {
  const norm = magnitude(vector)

  if (norm === 0) {
    return vector.slice()
  }

  const normalized = new Float32Array(vector.length)

  for (let index = 0; index < vector.length; index += 1) {
    normalized[index] = vector[index] / norm
  }

  return normalized
}
