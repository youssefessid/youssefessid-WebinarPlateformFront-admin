import type { Category } from "./category"

export interface Subcategory {
  id: number
  name: string
  category?: {
    id: number
    name: string
  }
  categoryId?: number 
}