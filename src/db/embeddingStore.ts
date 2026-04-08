import type { EmbeddingRecord } from "@/db/db.types"
import { DB_STORES } from "@/db/db.types"
import { getAllRecords, getRecord, putRecord } from "@/db/idb"
import { vectorToArrayBuffer } from "@/utils/arrayMath"

export async function saveEmbeddingVector(id: string, vector: Float32Array) {
  const now = Date.now()

  const record: EmbeddingRecord = {
    id,
    vector: vectorToArrayBuffer(vector),
    dimensions: vector.length,
    normalized: true,
    createdAt: now,
    updatedAt: now,
  }

  await putRecord(DB_STORES.embeddings, record)
}

export async function getEmbeddingVector(id: string) {
  const record = await getRecord<EmbeddingRecord>(DB_STORES.embeddings, id)

  return record ? new Float32Array(record.vector) : null
}

export async function getAllEmbeddingVectors() {
  const records = await getAllRecords<EmbeddingRecord>(DB_STORES.embeddings)

  return records.map((record) => ({
    id: record.id,
    vector: new Float32Array(record.vector),
  }))
}
