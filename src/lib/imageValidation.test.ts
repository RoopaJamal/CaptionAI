import { imageValidationConfig, validateImageFile } from '@/lib/imageValidation'

describe('validateImageFile', () => {
  it('returns an error when file is missing', () => {
    expect(validateImageFile(null)).toBe('Please choose an image file.')
  })

  it('rejects unsupported file types', () => {
    const file = new File(['content'], 'sample.txt', { type: 'text/plain' })
    expect(validateImageFile(file)).toBe('Only JPEG, PNG, WebP, and GIF files are supported.')
  })

  it('rejects files larger than 5MB', () => {
    const bigContent = new Uint8Array(imageValidationConfig.maxSizeBytes + 1)
    const file = new File([bigContent], 'large.png', { type: 'image/png' })
    expect(validateImageFile(file)).toBe('Image must be 5MB or smaller.')
  })

  it('accepts a valid image file', () => {
    const file = new File(['ok'], 'photo.webp', { type: 'image/webp' })
    expect(validateImageFile(file)).toBeNull()
  })
})
