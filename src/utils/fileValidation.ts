export const MAX_IMAGE_BYTES = 25 * 1024 * 1024

export function validateImageFile(file: File) {
  if (!file.type.startsWith("image/")) {
    return `${file.name} is not a supported image file.`
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return `${file.name} exceeds the 25MB browser ingestion limit.`
  }

  return null
}

export function partitionValidImageFiles(files: File[]) {
  const validFiles: File[] = []
  const errors: string[] = []

  for (const file of files) {
    const validationError = validateImageFile(file)
    if (validationError) {
      errors.push(validationError)
      continue
    }

    validFiles.push(file)
  }

  return { validFiles, errors }
}
