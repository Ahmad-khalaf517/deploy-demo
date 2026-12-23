export interface Product {
  id: number
  name: string
  price: number
  category: string
  stock: number
}

export type NewProduct = Omit<Product, 'id'>

// A row as PostgreSQL returns it: NUMERIC columns arrive as strings.
export type ProductRow = Omit<Product, 'price'> & { price: string }
