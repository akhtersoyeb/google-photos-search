import type { EmbeddingCandidate } from "@/retrieval/retrieval.types"

export class EmbeddingCache {
  #vectors = new Map<string, Float32Array>()

  hydrate(entries: EmbeddingCandidate[]) {
    this.#vectors = new Map(
      entries.map((entry) => [entry.id, entry.vector.slice()])
    )
  }

  get(id: string) {
    return this.#vectors.get(id) ?? null
  }

  has(id: string) {
    return this.#vectors.has(id)
  }

  set(id: string, vector: Float32Array) {
    this.#vectors.set(id, vector)
  }

  delete(id: string) {
    this.#vectors.delete(id)
  }

  select(ids: string[]) {
    const selected: EmbeddingCandidate[] = []

    for (const id of ids) {
      const vector = this.#vectors.get(id)
      if (!vector) {
        continue
      }

      selected.push({ id, vector })
    }

    return selected
  }

  get size() {
    return this.#vectors.size
  }
}
