import type { ComponentType } from 'react'
import { createBrowserRouter } from 'react-router'
import { PublicLayout } from '@/layouts/PublicLayout/PublicLayout'
import CatalogPage from '@/pages/catalog/CatalogPage'
import AuthorPage from '@/pages/author/AuthorPage'
import AuthorsPage from '@/pages/authors/AuthorsPage'
import CountriesPage from '@/pages/countries/CountriesPage'
import CountryPage from '@/pages/country/CountryPage'
import HomePage from '@/pages/home/HomePage'
import { AboutPage, ContactsPage, TermsPage } from '@/pages/info/InfoPage'
import MaterialPage from '@/pages/material/MaterialPage'
import NotFoundPage from '@/pages/not-found/NotFoundPage'

// The admin panel is split into its own chunks, site visitors never download it
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default,
})

const lists = () => import('@/pages/admin/materials/lists')

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'catalog', element: <CatalogPage /> },
      { path: 'materials/:slug', element: <MaterialPage /> },
      { path: 'countries', element: <CountriesPage /> },
      { path: 'countries/:slug', element: <CountryPage /> },
      { path: 'authors', element: <AuthorsPage /> },
      { path: 'authors/:name', element: <AuthorPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'contacts', element: <ContactsPage /> },
      {
        path: 'support',
        hydrateFallbackElement: <></>,
        lazy: page(() => import('@/pages/info/SupportPage')),
      },
      { path: 'terms', element: <TermsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: 'admin/login',
    hydrateFallbackElement: <></>,
    lazy: page(() => import('@/pages/admin/login/LoginPage')),
  },
  {
    path: 'admin',
    hydrateFallbackElement: <></>,
    lazy: async () => ({
      Component: (await import('@/layouts/AdminLayout/AdminLayout')).AdminLayout,
    }),
    children: [
      { index: true, lazy: page(() => import('@/pages/admin/dashboard/DashboardPage')) },
      {
        path: 'materials',
        lazy: async () => ({ Component: (await lists()).MyMaterialsPage }),
      },
      {
        path: 'materials/new',
        lazy: page(() => import('@/pages/admin/material-form/MaterialFormPage')),
      },
      {
        path: 'materials/:id',
        lazy: page(() => import('@/pages/admin/material-detail/MaterialDetailPage')),
      },
      {
        path: 'materials/:id/edit',
        lazy: page(() => import('@/pages/admin/material-form/MaterialFormPage')),
      },
      { path: 'requests', lazy: async () => ({ Component: (await lists()).MyRequestsPage }) },
      { path: 'review', lazy: async () => ({ Component: (await lists()).ReviewQueuePage }) },
      { path: 'all', lazy: async () => ({ Component: (await lists()).AllMaterialsPage }) },
      { path: 'archive', lazy: async () => ({ Component: (await lists()).ArchivePage }) },
      { path: 'users', lazy: page(() => import('@/pages/admin/users/UsersPage')) },
      {
        path: 'dictionaries',
        lazy: page(() => import('@/pages/admin/dictionaries/DictionariesPage')),
      },
      {
        path: 'recommendations',
        lazy: page(() => import('@/pages/admin/recommendations/RecommendationsPage')),
      },
      { path: 'storage', lazy: page(() => import('@/pages/admin/storage/StoragePage')) },
      {
        path: 'notifications',
        lazy: page(() => import('@/pages/admin/notifications/NotificationsPage')),
      },
      { path: 'messages', lazy: page(() => import('@/pages/admin/messages/MessagesPage')) },
      {
        path: 'support-requests',
        lazy: page(() => import('@/pages/admin/support/SupportRequestsPage')),
      },
      {
        path: 'support-page',
        lazy: page(() => import('@/pages/admin/support-page/SupportPageSettings')),
      },
      {
        path: 'site-contacts',
        lazy: page(() => import('@/pages/admin/site-contacts/SiteContactsPage')),
      },
      { path: 'profile', lazy: page(() => import('@/pages/admin/profile/ProfilePage')) },
      {
        path: 'support-requests/:id',
        lazy: page(() => import('@/pages/admin/support/SupportRequestPage')),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
