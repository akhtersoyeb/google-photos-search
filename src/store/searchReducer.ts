import { DEFAULT_TOP_K } from "@/inference/modelConfig"
import type { ImageRecord } from "@/types/image.types"
import type { SearchQueryMode, SearchResult } from "@/types/search.types"
import type {
  ModelProgressPayload,
  SearchAppState,
} from "@/store/store.types"

type SearchAction =
  | {
      type: "HYDRATE_LIBRARY"
      library: ImageRecord[]
    }
  | {
      type: "UPSERT_LIBRARY_ITEMS"
      items: ImageRecord[]
    }
  | {
      type: "SET_QUERY_TEXT"
      text: string
    }
  | {
      type: "SET_QUERY_IMAGE"
      file: File
      previewDataUrl: string
    }
  | {
      type: "ACTIVATE_QUERY_MODE"
      mode: SearchQueryMode
    }
  | {
      type: "CLEAR_QUERY_IMAGE"
    }
  | {
      type: "CLEAR_SEARCH"
    }
  | {
      type: "SEARCH_STARTED"
    }
  | {
      type: "SEARCH_COMPLETED"
      hits: SearchResult[]
      mode: Exclude<SearchQueryMode, null>
    }
  | {
      type: "SEARCH_FAILED"
      message: string
    }
  | {
      type: "MODEL_PROGRESS"
      payload: ModelProgressPayload
    }
  | {
      type: "MODEL_READY"
      modelId: string
      sharedArrayBuffer: boolean
    }
  | {
      type: "MODEL_ERROR"
      message: string
    }
  | {
      type: "UPLOAD_STARTED"
      total: number
    }
  | {
      type: "UPLOAD_PROGRESS"
      total: number
      processed: number
      skipped: number
      currentFileName: string | null
    }
  | {
      type: "UPLOAD_COMPLETED"
    }
  | {
      type: "UPLOAD_FAILED"
      messages: string[]
    }
  | {
      type: "CLEAR_UPLOAD_ERRORS"
    }

const initialState: SearchAppState = {
  query: {
    activeMode: null,
    text: "",
    imageFile: null,
    imagePreviewDataUrl: null,
  },
  results: {
    hits: [],
    totalIndexed: 0,
    topK: DEFAULT_TOP_K,
    isSearching: false,
    lastQueryMode: null,
    error: null,
  },
  model: {
    status: "idle",
    message: "Waiting to boot the CLIP Web Worker.",
    progress: 0,
    files: {},
    modelId: "uninitialized",
    device: "wasm",
    sharedArrayBuffer: false,
    lastUpdatedAt: null,
    error: null,
  },
  library: [],
  upload: {
    isUploading: false,
    total: 0,
    processed: 0,
    skipped: 0,
    currentFileName: null,
    errors: [],
  },
  hydrated: false,
}

function mergeLibrary(current: ImageRecord[], incoming: ImageRecord[]) {
  const next = new Map(current.map((item) => [item.id, item]))

  for (const item of incoming) {
    next.set(item.id, item)
  }

  return Array.from(next.values()).sort(
    (left, right) => right.updatedAt - left.updatedAt
  )
}

export function searchReducer(
  state: SearchAppState,
  action: SearchAction
): SearchAppState {
  switch (action.type) {
    case "HYDRATE_LIBRARY": {
      const library = mergeLibrary([], action.library)

      return {
        ...state,
        hydrated: true,
        library,
        results: {
          ...state.results,
          totalIndexed: library.length,
        },
      }
    }

    case "UPSERT_LIBRARY_ITEMS": {
      const library = mergeLibrary(state.library, action.items)

      return {
        ...state,
        library,
        results: {
          ...state.results,
          totalIndexed: library.length,
        },
      }
    }

    case "SET_QUERY_TEXT":
      return {
        ...state,
        query: {
          ...state.query,
          text: action.text,
        },
      }

    case "SET_QUERY_IMAGE":
      return {
        ...state,
        query: {
          ...state.query,
          imageFile: action.file,
          imagePreviewDataUrl: action.previewDataUrl,
        },
      }

    case "ACTIVATE_QUERY_MODE":
      return {
        ...state,
        query: {
          ...state.query,
          activeMode: action.mode,
        },
      }

    case "CLEAR_QUERY_IMAGE":
      return {
        ...state,
        query: {
          ...state.query,
          imageFile: null,
          imagePreviewDataUrl: null,
          activeMode:
            state.query.activeMode === "image" ? null : state.query.activeMode,
        },
      }

    case "CLEAR_SEARCH":
      return {
        ...state,
        query: {
          activeMode: null,
          text: "",
          imageFile: null,
          imagePreviewDataUrl: null,
        },
        results: {
          ...state.results,
          hits: [],
          isSearching: false,
          lastQueryMode: null,
          error: null,
        },
      }

    case "SEARCH_STARTED":
      return {
        ...state,
        results: {
          ...state.results,
          isSearching: true,
          error: null,
        },
      }

    case "SEARCH_COMPLETED":
      return {
        ...state,
        results: {
          ...state.results,
          hits: action.hits,
          isSearching: false,
          lastQueryMode: action.mode,
          error: null,
        },
      }

    case "SEARCH_FAILED":
      return {
        ...state,
        results: {
          ...state.results,
          isSearching: false,
          error: action.message,
        },
      }

    case "MODEL_PROGRESS":
      return {
        ...state,
        model: {
          ...state.model,
          status: action.payload.status,
          message: action.payload.message,
          progress: action.payload.progress,
          files: action.payload.files,
          modelId: action.payload.modelId,
          sharedArrayBuffer: action.payload.sharedArrayBuffer,
          lastUpdatedAt: Date.now(),
          error: null,
        },
      }

    case "MODEL_READY":
      return {
        ...state,
        model: {
          ...state.model,
          status: "ready",
          message: "CLIP encoders are hot and ready for semantic search.",
          progress: 100,
          modelId: action.modelId,
          sharedArrayBuffer: action.sharedArrayBuffer,
          lastUpdatedAt: Date.now(),
          error: null,
        },
      }

    case "MODEL_ERROR":
      return {
        ...state,
        model: {
          ...state.model,
          status: "error",
          message: "Model boot failed.",
          error: action.message,
          lastUpdatedAt: Date.now(),
        },
      }

    case "UPLOAD_STARTED":
      return {
        ...state,
        upload: {
          ...state.upload,
          isUploading: true,
          total: action.total,
          processed: 0,
          skipped: 0,
          currentFileName: null,
          errors: [],
        },
      }

    case "UPLOAD_PROGRESS":
      return {
        ...state,
        upload: {
          ...state.upload,
          total: action.total,
          processed: action.processed,
          skipped: action.skipped,
          currentFileName: action.currentFileName,
        },
      }

    case "UPLOAD_COMPLETED":
      return {
        ...state,
        upload: {
          ...state.upload,
          isUploading: false,
          currentFileName: null,
        },
      }

    case "UPLOAD_FAILED":
      return {
        ...state,
        upload: {
          ...state.upload,
          isUploading: false,
          currentFileName: null,
          errors: [...state.upload.errors, ...action.messages],
        },
      }

    case "CLEAR_UPLOAD_ERRORS":
      return {
        ...state,
        upload: {
          ...state.upload,
          errors: [],
        },
      }

    default:
      return state
  }
}

export { initialState as initialSearchState }
export type { SearchAction }
