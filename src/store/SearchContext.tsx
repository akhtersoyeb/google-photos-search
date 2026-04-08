import * as React from "react"
import { startTransition } from "react"

import { getAllEmbeddingVectors } from "@/db/embeddingStore"
import { getAllMetadata } from "@/db/metadataStore"
import { EmbeddingCache } from "@/store/embeddingCache"
import {
  initialSearchState,
  searchReducer,
  type SearchAction,
} from "@/store/searchReducer"
import type { SearchAppState } from "@/store/store.types"
import { InferenceWorkerBridge } from "@/workers/workerBridge"
import type { WorkerErrorResponse, WorkerReadyResponse } from "@/workers/worker.types"

type SearchContextValue = {
  state: SearchAppState
  dispatch: React.Dispatch<SearchAction>
  bridge: InferenceWorkerBridge | null
  embeddingCache: EmbeddingCache
}

const SearchContext = React.createContext<SearchContextValue | undefined>(
  undefined
)

function handleWorkerReadyMessage(
  dispatch: React.Dispatch<SearchAction>,
  message: WorkerReadyResponse
) {
  dispatch({
    type: "MODEL_READY",
    modelId: message.modelId,
    sharedArrayBuffer: message.sharedArrayBuffer,
  })
}

function handleWorkerErrorMessage(
  dispatch: React.Dispatch<SearchAction>,
  message: WorkerErrorResponse
) {
  dispatch({
    type: "MODEL_ERROR",
    message: message.message,
  })
}

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = React.useReducer(searchReducer, initialSearchState)
  const [bridge, setBridge] = React.useState<InferenceWorkerBridge | null>(null)
  const embeddingCacheRef = React.useRef(new EmbeddingCache())

  React.useEffect(() => {
    const workerBridge = new InferenceWorkerBridge({
      onEvent: (message) => {
        switch (message.type) {
          case "MODEL_PROGRESS":
            dispatch({
              type: "MODEL_PROGRESS",
              payload: {
                status: "loading",
                message: message.message,
                progress: message.progress,
                files: message.files,
                modelId: message.modelId,
                sharedArrayBuffer: message.sharedArrayBuffer,
              },
            })
            break

          case "MODEL_READY":
            handleWorkerReadyMessage(dispatch, message)
            break

          case "ERROR":
            handleWorkerErrorMessage(dispatch, message)
            break
        }
      },
    })

    setBridge(workerBridge)

    return () => {
      workerBridge.dispose()
    }
  }, [])

  React.useEffect(() => {
    let disposed = false

    void Promise.all([getAllMetadata(), getAllEmbeddingVectors()])
      .then(([metadata, embeddings]) => {
        if (disposed) {
          return
        }

        embeddingCacheRef.current.hydrate(embeddings)

        const library = metadata.map(({ blob: _blob, ...record }) => record)

        startTransition(() => {
          dispatch({
            type: "HYDRATE_LIBRARY",
            library,
          })
        })
      })
      .catch((error) => {
        if (disposed) {
          return
        }

        dispatch({
          type: "UPLOAD_FAILED",
          messages: [
            error instanceof Error
              ? error.message
              : "Failed to hydrate the IndexedDB image library.",
          ],
        })
      })

    return () => {
      disposed = true
    }
  }, [])

  const value = {
    state,
    dispatch,
    bridge,
    embeddingCache: embeddingCacheRef.current,
  } satisfies SearchContextValue

  return (
    <SearchContext.Provider value={value}>{children}</SearchContext.Provider>
  )
}

export function useSearchContext() {
  const context = React.useContext(SearchContext)

  if (!context) {
    throw new Error("useSearchContext must be used within a SearchProvider.")
  }

  return context
}
