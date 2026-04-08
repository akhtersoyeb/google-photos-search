export function dotProduct(left: Float32Array, right: Float32Array) {
  const length = Math.min(left.length, right.length)
  let total = 0

  for (let index = 0; index < length; index += 1) {
    total += left[index] * right[index]
  }

  return total
}

export function magnitude(vector: Float32Array) {
  let sum = 0

  for (let index = 0; index < vector.length; index += 1) {
    sum += vector[index] * vector[index]
  }

  return Math.sqrt(sum)
}

export function copyVector(vector: Float32Array) {
  return vector.slice()
}

export function vectorToArrayBuffer(vector: Float32Array) {
  return copyVector(vector).buffer
}
