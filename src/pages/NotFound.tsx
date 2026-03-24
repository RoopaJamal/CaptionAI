import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="glass-card max-w-md space-y-3 p-8 text-center">
        <p className="font-mono text-sm text-muted-foreground">404</p>
        <h1 className="text-3xl font-semibold text-foreground">Page not found</h1>
        <p className="text-sm text-muted-foreground">The route you requested does not exist.</p>
        <Link to="/">
          <Button>Back to CaptionAI</Button>
        </Link>
      </div>
    </main>
  )
}
