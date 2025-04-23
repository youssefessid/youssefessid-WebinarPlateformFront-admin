// Types pour les plans
export interface Plan {
  id: string
  name: string
  description: string
  price: number
  features: string[]
  color: string
}

// Types pour les pays, industries et tailles d'entreprise
export interface Country {
  code: string
  name: string
  flag: string
  prefix: string
}

export interface Industry {
  value: string
  label: string
}

export interface CompanySize {
  value: string
  label: string
}

// Types pour les catégories et sous-catégories
export interface Category {
  id?: number
  name: string
  subcategories?: Subcategory[]
}

export interface Subcategory {
  id?: number
  name: string
  categoryId?: number
}
