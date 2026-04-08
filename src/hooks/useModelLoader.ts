import * as React from "react"

import { useSearchContext } from "@/store/SearchContext"

export function useModelLoader() {
  const { bridge, dispatch, state } = useSearchContext()

  const loadModel = React.useCallback(async () => {
    if (!bridge) {
      return
    }

    if (state.model.status === "loading" || state.model.status === "ready") {
      return
    }

    dispatch({
      type: "MODEL_PROGRESS",
      payload: {
        status: "loading",
        message: "Booting the Web Worker and ONNX runtime.",
        progress: Math.max(state.model.progress, 1),
        files: state.model.files,
        modelId: state.model.modelId,
        sharedArrayBuffer: typeof SharedArrayBuffer !== "undefined",
      },
    })

    await bridge.init()
  }, [bridge, dispatch, state.model])

  React.useEffect(() => {
    if (state.model.status !== "idle") {
      return
    }

    void loadModel()
  }, [loadModel, state.model.status])

  return {
    model: state.model,
    loadModel,
  }
}
