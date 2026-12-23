// The chosen category lives in a store so it survives opening a product and coming back.
import { create } from 'zustand'

interface FilterState {
  category: string
  setCategory: (category: string) => void
}

export const useFilterStore = create<FilterState>()((set) => ({
  category: '',
  setCategory: (category) => set({ category }),
}))
