import {
  BrainCircuit,
  Database,
  ScanSearch,
  Workflow,
} from "lucide-react"

import { ImageQueryDropzone } from "@/components/search/ImageQueryDropzone"
import { SearchBar } from "@/components/search/SearchBar"
import { ResultsGrid } from "@/components/results/ResultsGrid"
import { ModelStatusBar } from "@/components/status/ModelStatusBar"
import { UploadPanel } from "@/components/upload/UploadPanel"
import { Badge } from "@/components/ui/badge"
import { SearchProvider, useSearchContext } from "@/store/SearchContext"
import { useEmbeddingCache } from "@/hooks/useEmbeddingCache"
import { useImageUpload } from "@/hooks/useImageUpload"
import { useModelLoader } from "@/hooks/useModelLoader"
import { useSearch } from "@/hooks/useSearch"

function ArchitectureChip({
  icon: Icon,
  label,
  detail,
}: {
  icon: typeof BrainCircuit
  label: string
  detail: string
}) {
  return (
    <div className="rounded-[1.4rem] border border-border/70 bg-card/70 p-4 backdrop-blur-sm">
      <div className="mb-3 flex items-center gap-2">
        <div className="rounded-2xl border border-border/70 bg-background/80 p-2">
          <Icon className="size-4 text-primary" />
        </div>
        <p className="text-sm font-medium">{label}</p>
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">{detail}</p>
    </div>
  )
}

function SemanticSearchExperience() {
  const { state, dispatch } = useSearchContext()
  const { model, loadModel } = useModelLoader()
  const { ingestFiles, upload } = useImageUpload()
  const {
    query,
    results,
    setTextQuery,
    runTextSearch,
    runImageSearch,
    clearSearch,
    clearImageQuery,
  } = useSearch()
  const { size: cacheSize } = useEmbeddingCache()

  return (
    <div className="relative isolate min-h-svh overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(circle_at_top_left,oklch(0.94_0.1_183/0.6),transparent_46%),radial-gradient(circle_at_top_right,oklch(0.91_0.08_75/0.45),transparent_38%),linear-gradient(180deg,oklch(0.99_0.012_95),transparent)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(transparent_0%,transparent_calc(100%-1px),color-mix(in_oklab,var(--border)_28%,transparent)_100%),linear-gradient(90deg,transparent_0%,transparent_calc(100%-1px),color-mix(in_oklab,var(--border)_20%,transparent)_100%)] bg-[size:72px_72px] opacity-[0.18]" />

      <main className="relative mx-auto flex min-h-svh w-full max-w-7xl flex-col gap-6 px-4 py-6 md:px-8 lg:gap-8 lg:px-10 lg:py-10">
        <section className="rounded-[2rem] border border-border/70 bg-card/72 p-6 shadow-[0_35px_100px_-55px_color-mix(in_oklab,var(--foreground)_25%,transparent)] backdrop-blur-md md:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <Badge>Browser-native semantic search</Badge>
            <Badge variant="secondary">CLIP + Transformers.js</Badge>
            <Badge variant="outline">Web Worker + IndexedDB</Badge>
          </div>

          <div className="mt-5 grid gap-8 xl:grid-cols-[1.2fr,0.8fr] xl:items-end">
            <div className="space-y-4">
              <h1 className="max-w-4xl font-heading text-4xl leading-tight tracking-[-0.03em] text-balance md:text-5xl">
                Search your image library with language, examples, and no
                backend server.
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg">
                CLIP text and image encoders run inside a browser worker, ONNX
                inference is accelerated by WebAssembly, and normalized vectors
                are persisted in IndexedDB for instant local retrieval across
                sessions.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <ArchitectureChip
                icon={BrainCircuit}
                label="Shared embedding space"
                detail="Text strings and images land in the same 512-d vector space for multimodal retrieval."
              />
              <ArchitectureChip
                icon={Workflow}
                label="Client-side pipeline"
                detail="Upload, encode, normalize, rank, and persist entirely in the browser with no server round-trips."
              />
              <ArchitectureChip
                icon={Database}
                label="Persistent vector store"
                detail="Embeddings, metadata, and model artifacts are cached locally so sessions resume warm."
              />
              <ArchitectureChip
                icon={ScanSearch}
                label="Top-k retrieval"
                detail="Cosine similarity reduces to a dot product because all stored vectors are normalized once at ingestion."
              />
            </div>
          </div>
        </section>

        <ModelStatusBar
          model={model}
          indexedCount={state.library.length}
          cacheSize={cacheSize}
          onReload={() => {
            void loadModel()
          }}
        />

        <div className="grid gap-6 xl:grid-cols-[380px,minmax(0,1fr)]">
          <aside className="space-y-6">
            <SearchBar
              value={query.text}
              indexedCount={state.library.length}
              isBusy={results.isSearching}
              onChange={(text) => setTextQuery(text)}
              onSearch={() => {
                void runTextSearch(query.text)
              }}
              onClear={() => {
                if (query.activeMode === "text") {
                  clearSearch()
                  return
                }

                dispatch({
                  type: "SET_QUERY_TEXT",
                  text: "",
                })
              }}
            />

            <ImageQueryDropzone
              previewDataUrl={query.imagePreviewDataUrl}
              isBusy={results.isSearching}
              onPickImage={(file) => {
                void runImageSearch(file)
              }}
              onClear={() => {
                if (query.activeMode === "image") {
                  clearSearch()
                  return
                }

                clearImageQuery()
              }}
            />

            <UploadPanel
              upload={upload}
              indexedCount={state.library.length}
              recentImages={state.library.slice(0, 3)}
              onUpload={(files) => {
                void ingestFiles(files)
              }}
            />
          </aside>

          <ResultsGrid
            hits={results.hits}
            library={state.library}
            query={query}
            isSearching={results.isSearching}
            error={results.error}
          />
        </div>
      </main>
    </div>
  )
}

export function App() {
  return (
    <SearchProvider>
      <SemanticSearchExperience />
    </SearchProvider>
  )
}

export default App
