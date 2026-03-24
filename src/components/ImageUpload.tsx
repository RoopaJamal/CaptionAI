import { AnimatePresence, motion } from 'framer-motion'
import { ImagePlus, X } from 'lucide-react'
import { type DragEvent, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { imageValidationConfig, validateImageFile } from '@/lib/imageValidation'
import { cn } from '@/lib/utils'

interface ImageUploadProps {
  previewUrl: string | null
  onFileSelect: (file: File) => void
  onClear: () => void
}

export function ImageUpload({ previewUrl, onFileSelect, onClear }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const validateAndSelect = (file: File | null) => {
    const validationError = validateImageFile(file)
    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    onFileSelect(file as File)
  }

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    setIsDragging(false)
    validateAndSelect(event.dataTransfer.files[0] ?? null)
  }

  return (
    <section className="glass-card p-4 md:p-6">
      {!previewUrl ? (
        <label
          className={cn('upload-zone', isDragging && 'upload-zone-active')}
          onDragEnter={() => setIsDragging(true)}
          onDragLeave={() => setIsDragging(false)}
          onDragOver={(event) => event.preventDefault()}
          onDrop={onDrop}
        >
          <input
            ref={inputRef}
            accept={imageValidationConfig.acceptedTypes.join(',')}
            className="hidden"
            type="file"
            onChange={(event) => validateAndSelect(event.target.files?.[0] ?? null)}
          />
          <ImagePlus className="h-8 w-8 text-primary" />
          <div className="space-y-1 text-center">
            <p className="text-base font-medium text-foreground">Drag and drop an image</p>
            <p className="text-sm text-muted-foreground">or click to browse (JPEG, PNG, WebP, GIF up to 5MB)</p>
          </div>
          <Button type="button" variant="outline" onClick={() => inputRef.current?.click()}>
            Choose File
          </Button>
        </label>
      ) : (
        <div className="relative overflow-hidden rounded-2xl border border-white/15">
          <img alt="Selected preview" className="max-h-[420px] w-full object-contain bg-black/20" src={previewUrl} />
          <button
            aria-label="Clear selected image"
            className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition hover:bg-black"
            type="button"
            onClick={onClear}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <AnimatePresence>
        {error ? (
          <motion.p
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-sm text-red-400"
            initial={{ opacity: 0, y: -6 }}
            exit={{ opacity: 0, y: -6 }}
          >
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </section>
  )
}
