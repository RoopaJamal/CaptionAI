import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'sonner'
import { RouterProvider } from 'react-router-dom'

import { AppProviders } from '@/providers/AppProviders'
import { router } from '@/app/router'
import '@/index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppProviders>
      <RouterProvider router={router} />
      <Toaster richColors position="top-right" />
    </AppProviders>
  </React.StrictMode>,
)
