// Shared CLIENT state: what the user chose. Only ids, never copies of products.
import { create } from 'zustand'

interface CartState {
  productIds: number[]
  addItem: (id: number) => void
  removeItem: (id: number) => void
  clear: () => void
}

export const useCartStore = create<CartState>()((set) => ({
  productIds: [],
  addItem: (id) => set((s) => ({ productIds: [...s.productIds, id] })),
  removeItem: (id) => set((s) => ({ productIds: s.productIds.filter((x) => x !== id) })),
  clear: () => set({ productIds: [] }),
}))
