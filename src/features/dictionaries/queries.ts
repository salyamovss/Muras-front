import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from './api'
import type { DictionaryKind, DictionarySaveRequest } from './types'

// публичные списки (стран, тем, языков) кэшируются отдельно, их тоже нужно обновить
const publicKeys: Record<DictionaryKind, string> = {
  countries: 'countries',
  categories: 'categories',
  languages: 'original-languages',
}

export function useDictionary(kind: DictionaryKind) {
  return useQuery({
    queryKey: ['dictionaries', kind],
    queryFn: ({ signal }) => api.fetchDictionary(kind, signal),
  })
}

export function useMaterialTypes() {
  return useQuery({
    queryKey: ['dictionaries', 'material-types'],
    queryFn: ({ signal }) => api.fetchMaterialTypes(signal),
  })
}

export function useCover(kind: api.CoverKind) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File | null }) =>
      file ? api.uploadCover(kind, id, file) : api.deleteCover(kind, id),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['dictionaries', kind] }),
        queryClient.invalidateQueries({ queryKey: [publicKeys[kind]] }),
      ]),
  })
}

export type DictionaryAction =
  | { type: 'create'; body: DictionarySaveRequest }
  | { type: 'update'; key: string; body: DictionarySaveRequest }
  | { type: 'visibility'; key: string; visible: boolean }
  | { type: 'delete'; key: string; withMaterials?: boolean }
  | { type: 'default'; key: string }

export function useDictionaryAction(kind: DictionaryKind) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (action: DictionaryAction) => {
      switch (action.type) {
        case 'create':
          return api.createEntry(kind, action.body)
        case 'update':
          return api.updateEntry(kind, action.key, action.body)
        case 'visibility':
          return api.setEntryVisibility(kind, action.key, action.visible)
        case 'delete':
          return api.deleteEntry(kind, action.key, action.withMaterials)
        case 'default':
          return api.makeDefaultCountry(action.key)
      }
    },
    onSuccess: (_, action) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['dictionaries', kind] }),
        queryClient.invalidateQueries({ queryKey: [publicKeys[kind]] }),
        action.type === 'delete' && action.withMaterials
          ? Promise.all([
              queryClient.invalidateQueries({ queryKey: ['admin-materials'] }),
              queryClient.invalidateQueries({ queryKey: ['materials'] }),
            ])
          : undefined,
      ]),
  })
}
