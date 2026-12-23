// VITE_API_URL is read at BUILD time. Set it in Netlify/Vercel, then redeploy.
import type { NewProduct, Product } from './types'

const BASE = import.meta.env.VITE_API_URL

if (!BASE) {
  console.warn('VITE_API_URL is not set. API calls will fail.')
}

// Keeps the status and the per-field messages the API sends with a 400.
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fieldErrors: Partial<Record<keyof NewProduct, string>> = {},
  ) {
    super(message)
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  // 204 No Content has no body to parse
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) {
    const message = data?.error || `Request failed with status ${res.status}`
    throw new ApiError(message, res.status, data?.errors)
  }
  return data as T
}

export const api = {
  health: () => request<{ ok: boolean; db: string }>('/health'),
  listProducts: (category?: string) =>
    request<Product[]>(`/products${category ? `?category=${encodeURIComponent(category)}` : ''}`),
  getProduct: (id: string) => request<Product>(`/products/${id}`),
  createProduct: (product: NewProduct) =>
    request<Product>('/products', { method: 'POST', body: JSON.stringify(product) }),
  deleteProduct: (id: string) => request<null>(`/products/${id}`, { method: 'DELETE' }),
}
