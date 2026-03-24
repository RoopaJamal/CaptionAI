const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MAX_FILE_SIZE = 5 * 1024 * 1024

export function validateImageFile(file: File | null): string | null {
  if (!file) {
    return 'Please choose an image file.'
  }

  if (!ACCEPTED_TYPES.includes(file.type)) {
    return 'Only JPEG, PNG, WebP, and GIF files are supported.'
  }

  if (file.size > MAX_FILE_SIZE) {
    return 'Image must be 5MB or smaller.'
  }

  return null
}

export const imageValidationConfig = {
  acceptedTypes: ACCEPTED_TYPES,
  maxSizeBytes: MAX_FILE_SIZE,
}
