import { useSearchContext } from "@/store/SearchContext"

export function useEmbeddingCache() {
  const { embeddingCache, state } = useSearchContext()

  return {
    embeddingCache,
    size: state.library.length,
  }
}
