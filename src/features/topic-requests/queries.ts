import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { DictionarySaveRequest } from '@/features/dictionaries/types'
import * as api from './api'

const key = ['topic-requests']

export function useTopicRequests() {
  return useQuery({
    queryKey: key,
    queryFn: ({ signal }) => api.fetchTopicRequests(signal),
    staleTime: 0,
  })
}

export function useCreateTopicRequest() {
  return useMutation({ mutationFn: api.createTopicRequest })
}

export type TopicAnswer =
  | { type: 'approve'; id: string; body: DictionarySaveRequest }
  | { type: 'decline'; id: string; reason: string }

export function useAnswerTopicRequest() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (answer: TopicAnswer) => {
      if (answer.type === 'approve') await api.approveTopicRequest(answer.id, answer.body)
      else await api.declineTopicRequest(answer.id, answer.reason)
    },
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: key }),
        client.invalidateQueries({ queryKey: ['dictionaries', 'categories'] }),
        client.invalidateQueries({ queryKey: ['categories'] }),
      ]),
  })
}
