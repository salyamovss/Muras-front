import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import * as api from './api'

const publicKey = ['contacts']
const settingsKey = ['settings', 'contacts']

export function useSiteContacts() {
  return useQuery({
    queryKey: publicKey,
    queryFn: ({ signal }) => api.fetchSiteContacts(signal),
    staleTime: 5 * 60_000,
  })
}

export function useContactsSettings() {
  return useQuery({
    queryKey: settingsKey,
    queryFn: ({ signal }) => api.fetchContactsSettings(signal),
  })
}

export function useUpdateContactsSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.updateContactsSettings,
    onSuccess: (data) => {
      queryClient.setQueryData(settingsKey, data)
      queryClient.setQueryData(publicKey, data)
      // почта общая с почтой для обращений
      void queryClient.invalidateQueries({ queryKey: ['settings', 'support'] })
    },
  })
}

export interface ContactItem {
  key: 'email' | 'phone' | 'address'
  label: string
  value: string
  href?: string
}

// Пустые поля не показываются
export function useContactItems(): ContactItem[] {
  const { t } = useTranslation()
  const language = useUiLanguage()
  const { data } = useSiteContacts()
  if (!data) return []

  const items: ContactItem[] = []
  if (data.email) {
    items.push({
      key: 'email',
      label: t('contacts.email'),
      value: data.email,
      href: `mailto:${data.email}`,
    })
  }
  if (data.phone) {
    items.push({
      key: 'phone',
      label: t('contacts.phone'),
      value: data.phone,
      href: `tel:${data.phone.replace(/[^\d+]/g, '')}`,
    })
  }
  const address = data.address[language] || data.address.ru || data.address.ky || data.address.en
  if (address) items.push({ key: 'address', label: t('contacts.address'), value: address })
  return items
}
