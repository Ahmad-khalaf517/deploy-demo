export interface Product {
  id: number
  name: string
  price: number
  category: string
  stock: number
}

export type NewProduct = Omit<Product, 'id'>
