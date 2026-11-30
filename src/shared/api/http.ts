import { env } from '@/shared/config/env'

type QueryValue = string | number | boolean | null | undefined | string[]
export type Query = Record<string, QueryValue>

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  query?: Query
  body?: unknown
  signal?: AbortSignal
  // Sent without the access token and never retried through a token refresh
  anonymous?: boolean
}

export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(status: number, body: unknown) {
    const message =
      body && typeof body === 'object' && 'message' in body
        ? String((body as { message: unknown }).message)
        : `Request failed with status ${status}`
    super(message)
    this.status = status
    this.body = body
  }
}

interface AuthHandlers {
  getAccessToken: () => string | null
  // Returns true when a fresh access token is available
  refresh: () => Promise<boolean>
}

let auth: AuthHandlers = {
  getAccessToken: () => null,
  refresh: async () => false,
}

export function setAuthHandlers(handlers: AuthHandlers) {
  auth = handlers
}

function buildUrl(path: string, query?: Query) {
  const url = new URL(env.apiUrl + path, window.location.origin)
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (Array.isArray(value)) {
        for (const item of value) url.searchParams.append(key, item)
      } else if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value))
      }
    }
  }
  return url.toString()
}

async function send(path: string, options: RequestOptions) {
  const { method = 'GET', query, body, signal, anonymous } = options
  const headers: Record<string, string> = { Accept: 'application/json' }
  const isForm = body instanceof FormData
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json'

  const token = anonymous ? null : auth.getAccessToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(buildUrl(path, query), {
    method,
    headers,
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    signal,
  })
  return { response, sentToken: Boolean(token) }
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (env.useMocks) {
    const { handleMockRequest } = await import('./mock')
    return handleMockRequest<T>(options.method ?? 'GET', path, options.query, options.body)
  }

  let { response, sentToken } = await send(path, options)

  if (response.status === 401 && sentToken && (await auth.refresh())) {
    ;({ response } = await send(path, options))
  }

  if (response.status === 204) return undefined as T

  const data = await readBody(response)

  if (!response.ok) throw new ApiError(response.status, data)
  return data as T
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

export async function requestBlob(path: string): Promise<Blob> {
  let { response, sentToken } = await send(path, {})
  if (response.status === 401 && sentToken && (await auth.refresh())) {
    ;({ response } = await send(path, {}))
  }
  if (!response.ok) throw new ApiError(response.status, await readBody(response))
  return response.blob()
}

function xhrUpload(
  path: string,
  body: FormData,
  query: Query,
  onProgress?: (share: number) => void,
) {
  return new Promise<{ status: number; data: unknown }>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', buildUrl(path, query))
    xhr.setRequestHeader('Accept', 'application/json')
    const token = auth.getAccessToken()
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded / event.total)
    }
    xhr.onload = () => {
      let data: unknown = xhr.responseText || null
      try {
        data = xhr.responseText ? JSON.parse(xhr.responseText) : null
      } catch {
        // error bodies are sometimes plain text
      }
      resolve({ status: xhr.status, data })
    }
    xhr.onerror = () => reject(new ApiError(0, { message: 'Network error' }))
    xhr.send(body)
  })
}

// fetch cannot report upload progress, and videos can be up to 2 GB
export async function upload<T>(
  path: string,
  body: FormData,
  query: Query = {},
  onProgress?: (share: number) => void,
): Promise<T> {
  if (env.useMocks) return request<T>(path, { method: 'POST', body, query })

  let result = await xhrUpload(path, body, query, onProgress)
  if (result.status === 401 && (await auth.refresh())) {
    result = await xhrUpload(path, body, query, onProgress)
  }
  if (result.status < 200 || result.status >= 300) throw new ApiError(result.status, result.data)
  return result.data as T
}
