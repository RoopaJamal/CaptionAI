import { Clock3, Sparkles, GraduationCap } from 'lucide-react'

import type { CaptionStyle } from '@/lib/gemini'
import { Button } from '@/components/ui/button'

export interface CaptionHistoryItem {
  id: string
  caption: string
  style: CaptionStyle
  imageName: string
  createdAt: string
}

interface CaptionHistoryProps {
  items: CaptionHistoryItem[]
  onReuse: (item: CaptionHistoryItem) => void
  onClearAll: () => void
}

export function CaptionHistory({ items, onReuse, onClearAll }: CaptionHistoryProps) {
  if (items.length === 0) {
    return null
  }

  return (
    <section className="glass-card mt-6 space-y-4 p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-muted-foreground">
          <Clock3 className="h-4 w-4" />
          Recent Captions
        </h3>
        <Button size="sm" type="button" variant="ghost" onClick={onClearAll}>
          Clear History
        </Button>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <button
            key={item.id}
            className="w-full rounded-xl border border-white/10 bg-black/20 p-3 text-left transition hover:border-primary/50 hover:bg-black/30"
            type="button"
            onClick={() => onReuse(item)}
          >
            <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
              {item.style === 'creative' ? <Sparkles className="h-3.5 w-3.5" /> : <GraduationCap className="h-3.5 w-3.5" />}
              <span className="uppercase tracking-[0.15em]">{item.style}</span>
              <span>•</span>
              <span>{item.imageName}</span>
            </div>
            <p className="line-clamp-2 text-sm text-foreground">{item.caption}</p>
            <p className="mt-2 text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleString()}</p>
          </button>
        ))}
      </div>
    </section>
  )
}
