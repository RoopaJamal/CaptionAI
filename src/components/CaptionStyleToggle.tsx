import { GraduationCap, Sparkles } from 'lucide-react'

import type { CaptionStyle } from '@/lib/gemini'
import { cn } from '@/lib/utils'

interface CaptionStyleToggleProps {
  value: CaptionStyle
  onChange: (value: CaptionStyle) => void
}

export function CaptionStyleToggle({ value, onChange }: CaptionStyleToggleProps) {
  return (
    <div className="glass-card p-1">
      <div className="grid grid-cols-2 gap-1">
        <button
          type="button"
          className={cn(
            'inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition',
            value === 'creative' ? 'bg-primary text-primary-foreground shadow-glowPrimary' : 'text-muted-foreground',
          )}
          onClick={() => onChange('creative')}
        >
          <Sparkles className="h-4 w-4" />
          Creative
        </button>
        <button
          type="button"
          className={cn(
            'inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition',
            value === 'formal' ? 'bg-accent text-accent-foreground shadow-glowAccent' : 'text-muted-foreground',
          )}
          onClick={() => onChange('formal')}
        >
          <GraduationCap className="h-4 w-4" />
          Formal
        </button>
      </div>
    </div>
  )
}
