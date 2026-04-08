import type { MetadataRecord } from "@/db/db.types"
import { saveEmbeddingVector } from "@/db/embeddingStore"
import { saveMetadata } from "@/db/metadataStore"
import type { EmbeddingCache } from "@/store/embeddingCache"
import type { ImageRecord } from "@/types/image.types"
import { createPreviewDataUrl, buildImageFingerprint } from "@/utils/imagePreprocess"
import { l2Normalize } from "@/retrieval/l2Normalize"
import type { BatchIngestionProgress } from "@/retrieval/retrieval.types"

type BatchIngestionOptions = {
  files: File[]
  embeddingCache: EmbeddingCache
  existingIds: Set<string>
  encodeImage: (imageBlob: Blob) => Promise<Float32Array>
  onProgress?: (progress: BatchIngestionProgress) => void
}

export async function batchIngestion({
  files,
  embeddingCache,
  existingIds,
  encodeImage,
  onProgress,
}: BatchIngestionOptions) {
  const indexedImages: ImageRecord[] = []
  let completed = 0
  let skipped = 0

  for (const file of files) {
    const fingerprint = buildImageFingerprint(file)

    if (existingIds.has(fingerprint)) {
      skipped += 1
      completed += 1
      onProgress?.({
        total: files.length,
        completed,
        skipped,
        currentFileName: file.name,
      })
      continue
    }

    const [previewAsset, rawVector] = await Promise.all([
      createPreviewDataUrl(file),
      encodeImage(file),
    ])

    const vector = l2Normalize(rawVector)
    const now = Date.now()
    const record: MetadataRecord = {
      id: fingerprint,
      fingerprint,
      filename: file.name,
      mimeType: file.type,
      size: file.size,
      createdAt: now,
      updatedAt: now,
      width: previewAsset.width,
      height: previewAsset.height,
      previewDataUrl: previewAsset.previewDataUrl,
      blob: file,
      source: "upload",
      tags: [],
    }

    await Promise.all([
      saveEmbeddingVector(record.id, vector),
      saveMetadata(record),
    ])

    embeddingCache.set(record.id, vector)
    existingIds.add(record.id)
    indexedImages.push(record)
    completed += 1
    onProgress?.({
      total: files.length,
      completed,
      skipped,
      currentFileName: file.name,
    })
  }

  return indexedImages
}
