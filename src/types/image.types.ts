export type ImageSource = "upload" | "remote"

export type ImageRecord = {
  id: string
  fingerprint: string
  filename: string
  mimeType: string
  size: number
  createdAt: number
  updatedAt: number
  width?: number
  height?: number
  previewDataUrl: string
  blob?: Blob
  sourceUrl?: string
  source: ImageSource
  tags: string[]
}

export type UploadedFile = {
  id: string
  file: File
  fingerprint: string
  previewDataUrl: string
}
