import { dotProduct, magnitude } from "@/utils/arrayMath"

export function cosineSimilarity(
  left: Float32Array,
  right: Float32Array,
  assumeNormalized = true
) {
  if (assumeNormalized) {
    return dotProduct(left, right)
  }

  const leftMagnitude = magnitude(left)
  const rightMagnitude = magnitude(right)

  if (leftMagnitude === 0 || rightMagnitude === 0) {
    return 0
  }

  return dotProduct(left, right) / (leftMagnitude * rightMagnitude)
}
