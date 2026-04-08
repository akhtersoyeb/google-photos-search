import { Cpu, DatabaseZap, RefreshCw, ShieldCheck } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import type { ModelStatusSnapshot } from "@/types/model.types"

type ModelStatusBarProps = {
  model: ModelStatusSnapshot
  indexedCount: number
  cacheSize: number
  onReload: () => void
}

export function ModelStatusBar({
  model,
  indexedCount,
  cacheSize,
  onReload,
}: ModelStatusBarProps) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <Badge>{model.status}</Badge>
            <CardTitle className="text-xl">Model and runtime status</CardTitle>
            <CardDescription>{model.message}</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={onReload}>
            <RefreshCw className="size-4" />
            Reload
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <Progress value={model.progress} />

        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-[1.2rem] border border-border/70 bg-background/55 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium">
              <Cpu className="size-4 text-primary" />
              WASM runtime
            </div>
            <p className="text-sm text-muted-foreground">
              {model.device.toUpperCase()} backend • {model.modelId}
            </p>
          </div>

          <div className="rounded-[1.2rem] border border-border/70 bg-background/55 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium">
              <DatabaseZap className="size-4 text-primary" />
              Vector cache
            </div>
            <p className="text-sm text-muted-foreground">
              {indexedCount} persisted images • {cacheSize} in-memory vectors
            </p>
          </div>

          <div className="rounded-[1.2rem] border border-border/70 bg-background/55 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium">
              <ShieldCheck className="size-4 text-primary" />
              Buffer transport
            </div>
            <p className="text-sm text-muted-foreground">
              {model.sharedArrayBuffer
                ? "SharedArrayBuffer active"
                : "ArrayBuffer fallback path"}
            </p>
          </div>
        </div>

        {model.error ? (
          <div className="rounded-[1.2rem] border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {model.error}
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
