import * as React from "react"
import { startTransition } from "react"

import { batchIngestion } from "@/retrieval/batchIngestion"
import { useSearchContext } from "@/store/SearchContext"
import { partitionValidImageFiles } from "@/utils/fileValidation"

export function useImageUpload() {
  const { bridge, dispatch, state, embeddingCache } = useSearchContext()

  const ingestFiles = React.useCallback(
    async (files: File[]) => {
      dispatch({ type: "CLEAR_UPLOAD_ERRORS" })

      const { validFiles, errors } = partitionValidImageFiles(files)

      if (errors.length > 0) {
        dispatch({
          type: "UPLOAD_FAILED",
          messages: errors,
        })
      }

      if (validFiles.length === 0) {
        return
      }

      if (!bridge) {
        dispatch({
          type: "UPLOAD_FAILED",
          messages: ["The inference worker is not ready yet."],
        })
        return
      }

      try {
        await bridge.init()
        dispatch({
          type: "UPLOAD_STARTED",
          total: validFiles.length,
        })

        const existingIds = new Set(state.library.map((image) => image.id))
        const indexedImages = await batchIngestion({
          files: validFiles,
          embeddingCache,
          existingIds,
          encodeImage: (imageBlob) => bridge.encodeImage(imageBlob),
          onProgress: (progress) => {
            dispatch({
              type: "UPLOAD_PROGRESS",
              total: progress.total,
              processed: progress.completed,
              skipped: progress.skipped,
              currentFileName: progress.currentFileName,
            })
          },
        })

        startTransition(() => {
          dispatch({
            type: "UPSERT_LIBRARY_ITEMS",
            items: indexedImages,
          })
          dispatch({
            type: "UPLOAD_COMPLETED",
          })
        })
      } catch (error) {
        dispatch({
          type: "UPLOAD_FAILED",
          messages: [
            error instanceof Error
              ? error.message
              : "Batch ingestion failed unexpectedly.",
          ],
        })
      }
    },
    [bridge, dispatch, embeddingCache, state.library]
  )

  return {
    ingestFiles,
    upload: state.upload,
  }
}
