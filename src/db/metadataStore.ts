import type { MetadataRecord } from "@/db/db.types"
import { DB_STORES } from "@/db/db.types"
import { getAllRecords, getRecordByIndex, putRecord } from "@/db/idb"

export async function saveMetadata(record: MetadataRecord) {
  await putRecord(DB_STORES.metadata, record)
}

export async function getMetadataByFingerprint(fingerprint: string) {
  return getRecordByIndex<MetadataRecord>(
    DB_STORES.metadata,
    "fingerprint",
    fingerprint
  )
}

export async function getAllMetadata() {
  const records = await getAllRecords<MetadataRecord>(DB_STORES.metadata)

  return records.sort((left, right) => right.updatedAt - left.updatedAt)
}
