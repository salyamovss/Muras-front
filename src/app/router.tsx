import { createBrowserRouter } from 'react-router'
import { PublicLayout } from '@/layouts/PublicLayout/PublicLayout'
import CatalogPage from '@/pages/catalog/CatalogPage'
import CountryPage from '@/pages/country/CountryPage'
import HomePage from '@/pages/home/HomePage'
import MaterialPage from '@/pages/material/MaterialPage'
import NotFoundPage from '@/pages/not-found/NotFoundPage'

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'catalog', element: <CatalogPage /> },
      { path: 'materials/:slug', element: <MaterialPage /> },
      { path: 'countries', element: <CountryPage /> },
      { path: 'countries/:slug', element: <CountryPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
