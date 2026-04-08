import {
  DB_STORES,
  SEARCH_DB_NAME,
  SEARCH_DB_VERSION,
  type DbStoreName,
} from "@/db/db.types"

let dbPromise: Promise<IDBDatabase> | null = null

function requestToPromise<T>(request: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () =>
      reject(request.error ?? new Error("IndexedDB request failed."))
  })
}

function transactionToPromise(transaction: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onerror = () =>
      reject(transaction.error ?? new Error("IndexedDB transaction failed."))
    transaction.onabort = () =>
      reject(transaction.error ?? new Error("IndexedDB transaction aborted."))
  })
}

export function openSearchDB() {
  if (dbPromise) {
    return dbPromise
  }

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(SEARCH_DB_NAME, SEARCH_DB_VERSION)

    request.onupgradeneeded = () => {
      const database = request.result

      if (!database.objectStoreNames.contains(DB_STORES.embeddings)) {
        database.createObjectStore(DB_STORES.embeddings, { keyPath: "id" })
      }

      if (!database.objectStoreNames.contains(DB_STORES.metadata)) {
        const metadataStore = database.createObjectStore(DB_STORES.metadata, {
          keyPath: "id",
        })
        metadataStore.createIndex("fingerprint", "fingerprint", {
          unique: true,
        })
        metadataStore.createIndex("updatedAt", "updatedAt")
      }

      if (!database.objectStoreNames.contains(DB_STORES.modelCache)) {
        database.createObjectStore(DB_STORES.modelCache, { keyPath: "key" })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () =>
      reject(request.error ?? new Error("Unable to open IndexedDB."))
  })

  return dbPromise
}

export async function getRecord<T>(storeName: DbStoreName, key: IDBValidKey) {
  const database = await openSearchDB()
  const transaction = database.transaction(storeName, "readonly")
  const store = transaction.objectStore(storeName)
  const result = await requestToPromise(store.get(key))

  await transactionToPromise(transaction)
  return result as T | undefined
}

export async function getRecordByIndex<T>(
  storeName: DbStoreName,
  indexName: string,
  key: IDBValidKey
) {
  const database = await openSearchDB()
  const transaction = database.transaction(storeName, "readonly")
  const store = transaction.objectStore(storeName)
  const result = await requestToPromise(store.index(indexName).get(key))

  await transactionToPromise(transaction)
  return result as T | undefined
}

export async function getAllRecords<T>(storeName: DbStoreName) {
  const database = await openSearchDB()
  const transaction = database.transaction(storeName, "readonly")
  const store = transaction.objectStore(storeName)
  const result = await requestToPromise(store.getAll())

  await transactionToPromise(transaction)
  return result as T[]
}

export async function putRecord<T>(storeName: DbStoreName, value: T) {
  const database = await openSearchDB()
  const transaction = database.transaction(storeName, "readwrite")
  transaction.objectStore(storeName).put(value)

  await transactionToPromise(transaction)
}

export async function putRecords<T>(storeName: DbStoreName, values: T[]) {
  const database = await openSearchDB()
  const transaction = database.transaction(storeName, "readwrite")
  const store = transaction.objectStore(storeName)

  for (const value of values) {
    store.put(value)
  }

  await transactionToPromise(transaction)
}

export async function deleteRecord(storeName: DbStoreName, key: IDBValidKey) {
  const database = await openSearchDB()
  const transaction = database.transaction(storeName, "readwrite")
  transaction.objectStore(storeName).delete(key)

  await transactionToPromise(transaction)
}
