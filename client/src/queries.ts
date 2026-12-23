// Server data: one definition per query, so every reader shares the same key and cache entry.
import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from './api'
import { useCartStore } from './store/cartStore'

export const healthQuery = queryOptions({
  queryKey: ['health'],
  queryFn: api.health,
  retry: false,
})

// An empty category means "all products".
export const productsQuery = (category = '') =>
  queryOptions({
    queryKey: ['products', 'list', category],
    queryFn: () => api.listProducts(category),
    staleTime: 60_000, // fresh for one minute
  })

export const productQuery = (id: string) =>
  queryOptions({
    queryKey: ['products', 'detail', id],
    queryFn: () => api.getProduct(id),
    staleTime: 60_000,
  })

export function useCreateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.createProduct,
    // The server changed, so mark every product list as stale and refetch.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products', 'list'] }),
  })
}

export function useDeleteProduct() {
  const queryClient = useQueryClient()
  const removeItem = useCartStore((s) => s.removeItem)
  return useMutation({
    mutationFn: api.deleteProduct,
    onSuccess: (_data, id) => {
      removeItem(Number(id))
      queryClient.removeQueries({ queryKey: productQuery(id).queryKey })
      void queryClient.invalidateQueries({ queryKey: ['products', 'list'] })
    },
  })
}
