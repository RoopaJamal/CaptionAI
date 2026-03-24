import { motion } from 'framer-motion'
import { Copy, Download, Share2 } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'

interface CaptionDisplayProps {
  caption: string
}

export function CaptionDisplay({ caption }: CaptionDisplayProps) {
  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(caption)
    toast.success('Caption copied to clipboard')
  }

  const downloadText = () => {
    const blob = new Blob([caption], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'caption.txt'
    anchor.click()
    URL.revokeObjectURL(url)
    toast.success('Caption downloaded as .txt')
  }

  const shareCaption = async () => {
    if (!navigator.share) {
      toast.error('Web Share API is not supported on this device')
      return
    }

    try {
      await navigator.share({ text: caption, title: 'CaptionAI Result' })
    } catch {
      toast.message('Share cancelled')
    }
  }

  return (
    <motion.section
      animate={{ opacity: 1, y: 0 }}
      className="glass-card mt-6 space-y-4 p-6"
      initial={{ opacity: 0, y: 14 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <h3 className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Generated Caption</h3>
      <p className="whitespace-pre-wrap text-lg leading-relaxed text-foreground">{caption}</p>

      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={copyToClipboard}>
          <Copy className="mr-2 h-4 w-4" />
          Copy
        </Button>
        <Button type="button" variant="outline" onClick={downloadText}>
          <Download className="mr-2 h-4 w-4" />
          Download .txt
        </Button>
        <Button type="button" variant="outline" onClick={shareCaption}>
          <Share2 className="mr-2 h-4 w-4" />
          Share
        </Button>
      </div>
    </motion.section>
  )
}
