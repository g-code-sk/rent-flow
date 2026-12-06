export type ApiErrorBody = {
   statusCode?: number
   code: string
   message: string
   details?: unknown
}

export type ApiSuccess<T> = { ok: true; data: T }
export type ApiFailure = { ok: false; error: ApiErrorBody }
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure

const DEFAULT_ERROR: ApiErrorBody = { code: 'internal_error', message: 'Niečo sa pokazilo.' }

function isErrorBody(value: unknown): value is ApiErrorBody {
   return (
      typeof value === 'object' &&
      value !== null &&
      'code' in value &&
      typeof (value as { code: unknown }).code === 'string' &&
      'message' in value &&
      typeof (value as { message: unknown }).message === 'string'
   )
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<ApiResponse<T>> {
   try {
      const response = await fetch(url, init)
      if (response.status === 204) {
         return { ok: true, data: null as T }
      }

      const text = await response.text()
      const json: unknown = text.trim() ? JSON.parse(text) : null

      if (response.ok) {
         return { ok: true, data: json as T }
      }

      if (isErrorBody(json)) {
         return { ok: false, error: json }
      }
   } catch {
      // Network or non-JSON body
   }

   return { ok: false, error: DEFAULT_ERROR }
}

export async function fetchAsJson<T>(url: string): Promise<ApiResponse<T>> {
   return requestJson<T>(url)
}

export async function postJson<T>(url: string, body: unknown): Promise<ApiResponse<T>> {
   return requestJson<T>(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
   })
}

function fieldErrorLists(details: unknown): Record<string, string[] | undefined> | undefined {
   if (typeof details !== 'object' || details === null || !('fieldErrors' in details)) {
      return undefined
   }

   return (details as { fieldErrors?: Record<string, string[] | undefined> }).fieldErrors
}

export function getFieldErrorMessage(details: unknown, field: string): string | undefined {
   return fieldErrorLists(details)?.[field]?.[0]
}

export function readFieldErrors(details: unknown): Record<string, string> {
   const fieldErrors = fieldErrorLists(details)
   if (!fieldErrors) {
      return {}
   }

   const messages: Record<string, string> = {}
   for (const [field, fieldMessages] of Object.entries(fieldErrors)) {
      const message = fieldMessages?.[0]
      if (message) {
         messages[field] = message
      }
   }
   return messages
}
