import { useMutation, useQuery } from '@tanstack/react-query'
import * as api from './api'

export function useRecipients() {
  return useQuery({
    queryKey: ['messages', 'recipients'],
    queryFn: ({ signal }) => api.fetchRecipients(signal),
  })
}

export function useSendMessage() {
  return useMutation({ mutationFn: api.sendMessage })
}
