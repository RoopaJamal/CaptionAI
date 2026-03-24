import { LoaderCircle, KeyRound, Sparkles } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'

import { CaptionHistory, type CaptionHistoryItem } from '@/components/CaptionHistory'
import { CaptionDisplay } from '@/components/CaptionDisplay'
import { CaptionStyleToggle } from '@/components/CaptionStyleToggle'
import { ImageUpload } from '@/components/ImageUpload'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { generateCaption, isGeminiAuthError, type CaptionStyle } from '@/lib/gemini'

const API_KEY_STORAGE_KEY = 'captionai_api_key'
const CAPTION_HISTORY_STORAGE_KEY = 'captionai_caption_history'

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result?.toString() ?? ''
      const base64 = result.split(',')[1]
      if (!base64) {
        reject(new Error('Unable to process image file.'))
        return
      }
      resolve(base64)
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function IndexPage() {
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [style, setStyle] = useState<CaptionStyle>('creative')
  const [caption, setCaption] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showApiSettings, setShowApiSettings] = useState(false)
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(API_KEY_STORAGE_KEY) ?? '')
  const [history, setHistory] = useState<CaptionHistoryItem[]>(() => {
    const raw = localStorage.getItem(CAPTION_HISTORY_STORAGE_KEY)
    if (!raw) {
      return []
    }

    try {
      return JSON.parse(raw) as CaptionHistoryItem[]
    } catch {
      return []
    }
  })

  const hasApiKey = useMemo(() => apiKey.trim().length > 0, [apiKey])

  useEffect(() => {
    localStorage.setItem(API_KEY_STORAGE_KEY, apiKey)
  }, [apiKey])

  useEffect(() => {
    localStorage.setItem(CAPTION_HISTORY_STORAGE_KEY, JSON.stringify(history))
  }, [history])

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const onFileSelect = (file: File) => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setCaption('')
    setImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const clearImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setImageFile(null)
    setPreviewUrl(null)
    setCaption('')
  }

  const handleGenerate = useCallback(async () => {
    if (!imageFile) {
      toast.error('Please upload an image first.')
      return
    }

    if (!hasApiKey) {
      toast.error('Please add your Gemini API key to continue.')
      setShowApiSettings(true)
      return
    }

    try {
      setIsLoading(true)
      setCaption('')

      const base64Data = await fileToBase64(imageFile)
      const result = await generateCaption(base64Data, imageFile.type, style, apiKey.trim())
      setCaption(result)
      setHistory((prev) => {
        const next: CaptionHistoryItem = {
          id: crypto.randomUUID(),
          caption: result,
          style,
          imageName: imageFile.name,
          createdAt: new Date().toISOString(),
        }
        return [next, ...prev].slice(0, 8)
      })
      toast.success('Caption generated successfully')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to generate caption.'
      if (isGeminiAuthError(message)) {
        toast.error('Invalid or unauthorized API key. Check your Gemini key and try again.')
        setShowApiSettings(true)
      } else {
        toast.error(message)
      }
    } finally {
      setIsLoading(false)
    }
  }, [apiKey, hasApiKey, imageFile, style])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || !imageFile || isLoading) {
        return
      }

      const target = event.target as HTMLElement | null
      const isTextInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable

      if (isTextInput) {
        return
      }

      event.preventDefault()
      void handleGenerate()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleGenerate, imageFile, isLoading])

  const reuseHistoryItem = (item: CaptionHistoryItem) => {
    setCaption(item.caption)
    setStyle(item.style)
    toast.success('Loaded caption from history')
  }

  const clearHistory = () => {
    setHistory([])
    toast.success('Caption history cleared')
  }

  return (
    <div className="relative min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-black/35 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 md:px-8">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/20 text-primary shadow-glowPrimary">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">AI Vision</p>
              <h1 className="text-lg font-semibold text-foreground">CaptionAI</h1>
            </div>
          </div>

          <Button
            className={!hasApiKey ? 'pulse-glow' : undefined}
            type="button"
            variant="outline"
            onClick={() => setShowApiSettings((prev) => !prev)}
          >
            <KeyRound className="mr-2 h-4 w-4" />
            API Key Settings
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pb-14 pt-10 md:px-8">
        <motion.section
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
          initial={{ opacity: 0, y: 14 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">Cinematic Captioning</p>
          <h2 className="gradient-text text-balance text-4xl font-bold leading-tight md:text-5xl">
            Generate AI Captions for your images
          </h2>
        </motion.section>

        <AnimatePresence initial={false}>
          {showApiSettings ? (
            <motion.section
              animate={{ opacity: 1, height: 'auto' }}
              className="glass-card mb-8 overflow-hidden p-5"
              exit={{ opacity: 0, height: 0 }}
              initial={{ opacity: 0, height: 0 }}
            >
              <div className="space-y-3">
                <label className="block text-sm font-medium text-foreground" htmlFor="api-key">
                  Gemini API Key
                </label>
                <Input
                  id="api-key"
                  placeholder="Paste your Google AI Studio API key"
                  type="password"
                  value={apiKey}
                  onChange={(event) => setApiKey(event.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Create a key at{' '}
                  <a
                    className="text-primary underline-offset-4 transition hover:text-accent hover:underline"
                    href="https://aistudio.google.com/apikey"
                    rel="noreferrer"
                    target="_blank"
                  >
                    aistudio.google.com/apikey
                  </a>
                </p>
              </div>
            </motion.section>
          ) : null}
        </AnimatePresence>

        <ImageUpload previewUrl={previewUrl} onClear={clearImage} onFileSelect={onFileSelect} />

        {imageFile ? (
          <section className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <CaptionStyleToggle value={style} onChange={setStyle} />

            <Button className="glow-primary md:min-w-56" disabled={isLoading} type="button" onClick={handleGenerate}>
              {isLoading ? (
                <>
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Caption
                </>
              )}
            </Button>
          </section>
        ) : null}

        {imageFile ? (
          <p className="mt-2 font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">
            Shortcut: press Enter to generate
          </p>
        ) : null}

        {caption ? <CaptionDisplay caption={caption} /> : null}
        <CaptionHistory items={history} onClearAll={clearHistory} onReuse={reuseHistoryItem} />
      </main>

      <footer className="border-t border-white/10 py-5">
        <p className="text-center text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Powered by Google Gemini Vision API
        </p>
      </footer>
    </div>
  )
}
