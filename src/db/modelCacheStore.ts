import type { ModelCacheRecord } from "@/db/db.types"
import { DB_STORES } from "@/db/db.types"
import { deleteRecord, getAllRecords, getRecord, putRecord } from "@/db/idb"

type CacheProgressCallback = (data: {
  progress: number
  loaded: number
  total: number
}) => void

function headersToEntries(headers: Headers) {
  return Array.from(headers.entries())
}

async function responseToArrayBuffer(
  response: Response,
  progressCallback?: CacheProgressCallback
) {
  const clonedResponse = response.clone()

  if (!clonedResponse.body) {
    const body = await clonedResponse.arrayBuffer()
    progressCallback?.({
      progress: 100,
      loaded: body.byteLength,
      total: body.byteLength,
    })
    return body
  }

  const reader = clonedResponse.body.getReader()
  const chunks: Uint8Array[] = []
  const total = Number(clonedResponse.headers.get("content-length") ?? 0)
  let loaded = 0

  while (true) {
    const { done, value } = await reader.read()

    if (done) {
      break
    }

    if (!value) {
      continue
    }

    chunks.push(value)
    loaded += value.byteLength
    progressCallback?.({
      progress: total > 0 ? (loaded / total) * 100 : 100,
      loaded,
      total,
    })
  }

  const merged = new Uint8Array(loaded)
  let offset = 0

  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }

  return merged.buffer
}

function recordToResponse(record: ModelCacheRecord) {
  return new Response(record.body.slice(0), {
    status: record.status,
    statusText: record.statusText,
    headers: new Headers(record.headers),
  })
}

export function createIndexedModelCache() {
  return {
    async match(request: string) {
      const record = await getRecord<ModelCacheRecord>(DB_STORES.modelCache, request)
      return record ? recordToResponse(record) : undefined
    },
    async put(
      request: string,
      response: Response,
      progressCallback?: CacheProgressCallback
    ) {
      const body = await responseToArrayBuffer(response, progressCallback)

      const record: ModelCacheRecord = {
        key: request,
        body,
        headers: headersToEntries(response.headers),
        status: response.status,
        statusText: response.statusText,
        updatedAt: Date.now(),
        byteLength: body.byteLength,
        contentType: response.headers.get("content-type"),
      }

      await putRecord(DB_STORES.modelCache, record)
    },
    async delete(request: string) {
      await deleteRecord(DB_STORES.modelCache, request)
      return true
    },
  }
}

export async function getModelCacheRecords() {
  return getAllRecords<ModelCacheRecord>(DB_STORES.modelCache)
}
