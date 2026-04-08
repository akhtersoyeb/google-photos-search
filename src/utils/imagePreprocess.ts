export type PreviewAsset = {
  previewDataUrl: string
  width: number
  height: number
}

export function buildImageFingerprint(
  file: Pick<Blob, "size" | "type"> &
    Partial<Pick<File, "name" | "lastModified">>
) {
  const name = typeof file.name === "string" ? file.name : "blob"
  const lastModified =
    typeof file.lastModified === "number" ? file.lastModified : 0

  return [name, file.size, lastModified, file.type].join(":")
}

function readBlobAsDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result)
        return
      }

      reject(new Error("Unable to read image data."))
    }

    reader.onerror = () => {
      reject(reader.error ?? new Error("Unable to read image data."))
    }

    reader.readAsDataURL(blob)
  })
}

function loadImage(source: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()

    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("Unable to decode image preview."))
    image.src = source
  })
}

export async function createPreviewDataUrl(blob: Blob, maxEdge = 480) {
  const dataUrl = await readBlobAsDataUrl(blob)
  const image = await loadImage(dataUrl)
  const scale = Math.min(1, maxEdge / Math.max(image.width, image.height))
  const width = Math.max(1, Math.round(image.width * scale))
  const height = Math.max(1, Math.round(image.height * scale))
  const canvas = document.createElement("canvas")

  canvas.width = width
  canvas.height = height

  const context = canvas.getContext("2d")

  if (!context) {
    throw new Error("Canvas 2D context is unavailable.")
  }

  context.drawImage(image, 0, 0, width, height)

  return {
    previewDataUrl: canvas.toDataURL("image/webp", 0.84),
    width: image.width,
    height: image.height,
  } satisfies PreviewAsset
}
