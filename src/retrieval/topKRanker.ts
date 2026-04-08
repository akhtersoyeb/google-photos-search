import type { RankedHit } from "@/types/search.types"
import type { EmbeddingCandidate } from "@/retrieval/retrieval.types"
import { cosineSimilarity } from "@/retrieval/cosineSimilarity"

function insertRankedHit(buffer: RankedHit[], hit: RankedHit, limit: number) {
  let inserted = false

  for (let index = 0; index < buffer.length; index += 1) {
    if (hit.score > buffer[index].score) {
      buffer.splice(index, 0, hit)
      inserted = true
      break
    }
  }

  if (!inserted && buffer.length < limit) {
    buffer.push(hit)
  }

  if (buffer.length > limit) {
    buffer.length = limit
  }
}

export function topKRanker(
  queryVector: Float32Array,
  candidates: EmbeddingCandidate[],
  limit = 24,
  minScore = -1
) {
  const hits: RankedHit[] = []

  for (const candidate of candidates) {
    const score = cosineSimilarity(queryVector, candidate.vector)

    if (score < minScore) {
      continue
    }

    insertRankedHit(hits, { id: candidate.id, score }, limit)
  }

  return hits
}
