import { createBrowserRouter } from 'react-router-dom'

import { IndexPage } from '@/pages/Index'
import { NotFoundPage } from '@/pages/NotFound'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <IndexPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])
