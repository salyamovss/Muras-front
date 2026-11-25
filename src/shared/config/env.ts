export const env = {
  apiUrl: (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, ''),
  useMocks: import.meta.env.VITE_API_MOCKS === 'true',
}
