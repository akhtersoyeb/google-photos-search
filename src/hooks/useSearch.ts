import * as React from "react"
import { startTransition } from "react"

import { topKRanker } from "@/retrieval/topKRanker"
import { l2Normalize } from "@/retrieval/l2Normalize"
import { useSearchContext } from "@/store/SearchContext"
import type { SearchResult } from "@/types/search.types"
import {
  buildImageFingerprint,
  createPreviewDataUrl,
} from "@/utils/imagePreprocess"

function toErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message
  }

  return "Semantic search failed."
}

export function useSearch() {
  const { bridge, dispatch, state, embeddingCache } = useSearchContext()

  const setTextQuery = React.useCallback(
    (text: string) => {
      dispatch({ type: "SET_QUERY_TEXT", text })
    },
    [dispatch]
  )

  const runTextSearch = React.useCallback(
    async (text: string) => {
      const trimmed = text.trim()

      dispatch({ type: "SET_QUERY_TEXT", text })

      if (!trimmed) {
        dispatch({ type: "CLEAR_SEARCH" })
        return
      }

      if (!bridge) {
        dispatch({
          type: "SEARCH_FAILED",
          message: "The inference worker is not available yet.",
        })
        return
      }

      try {
        dispatch({ type: "ACTIVATE_QUERY_MODE", mode: "text" })
        dispatch({ type: "SEARCH_STARTED" })

        const queryVector = l2Normalize(await bridge.encodeText(trimmed))
        const candidates = embeddingCache.select(
          state.library.map((image) => image.id)
        )
        const hitLookup = new Map(state.library.map((image) => [image.id, image]))
        const hits = topKRanker(
          queryVector,
          candidates,
          state.results.topK
        ).reduce<SearchResult[]>((accumulator, hit) => {
          const image = hitLookup.get(hit.id)
          if (!image) {
            return accumulator
          }

          accumulator.push({
            id: hit.id,
            score: hit.score,
            image,
            matchedBy: "text",
          })

          return accumulator
        }, [])

        startTransition(() => {
          dispatch({
            type: "SEARCH_COMPLETED",
            hits,
            mode: "text",
          })
        })
      } catch (error) {
        dispatch({
          type: "SEARCH_FAILED",
          message: toErrorMessage(error),
        })
      }
    },
    [bridge, dispatch, embeddingCache, state.library, state.results.topK]
  )

  const runImageSearch = React.useCallback(
    async (file: File) => {
      if (!bridge) {
        dispatch({
          type: "SEARCH_FAILED",
          message: "The inference worker is not available yet.",
        })
        return
      }

      try {
        const previewAsset = await createPreviewDataUrl(file, 320)
        const fingerprint = buildImageFingerprint(file)
        const existingVector = embeddingCache.get(fingerprint)
        const queryVector = l2Normalize(
          existingVector ?? (await bridge.encodeImage(file))
        )

        dispatch({
          type: "SET_QUERY_IMAGE",
          file,
          previewDataUrl: previewAsset.previewDataUrl,
        })
        dispatch({ type: "ACTIVATE_QUERY_MODE", mode: "image" })
        dispatch({ type: "SEARCH_STARTED" })

        const candidates = embeddingCache.select(
          state.library.map((image) => image.id)
        )
        const hitLookup = new Map(state.library.map((image) => [image.id, image]))
        const hits = topKRanker(
          queryVector,
          candidates,
          state.results.topK
        ).reduce<SearchResult[]>((accumulator, hit) => {
          const image = hitLookup.get(hit.id)
          if (!image) {
            return accumulator
          }

          accumulator.push({
            id: hit.id,
            score: hit.score,
            image,
            matchedBy: "image",
          })

          return accumulator
        }, [])

        startTransition(() => {
          dispatch({
            type: "SEARCH_COMPLETED",
            hits,
            mode: "image",
          })
        })
      } catch (error) {
        dispatch({
          type: "SEARCH_FAILED",
          message: toErrorMessage(error),
        })
      }
    },
    [bridge, dispatch, embeddingCache, state.library, state.results.topK]
  )

  const clearSearch = React.useCallback(() => {
    dispatch({ type: "CLEAR_SEARCH" })
  }, [dispatch])

  const clearImageQuery = React.useCallback(() => {
    dispatch({ type: "CLEAR_QUERY_IMAGE" })
  }, [dispatch])

  return {
    query: state.query,
    results: state.results,
    setTextQuery,
    runTextSearch,
    runImageSearch,
    clearSearch,
    clearImageQuery,
  }
}
