export interface MenuCategory {
  id: number
  name: string
  sortOrder: number
  active: boolean
}

export interface CategoryPayload {
  name: string
  sortOrder: number
}

export interface MenuItem {
  id: number
  categoryId: number
  name: string
  description: string | null
  price: number
  veg: boolean
  available: boolean
  imageUrl: string | null
}

export interface MenuItemPayload {
  categoryId: number
  name: string
  description: string
  price: number
  veg: boolean
  imageUrl: string
}

export interface UploadSignature {
  cloudName: string
  apiKey: string
  timestamp: number
  folder: string
  signature: string
}

export interface PublicMenuItem {
  id: number
  name: string
  description: string | null
  price: number
  veg: boolean
  available: boolean
  imageUrl: string | null
}

export interface PublicMenuCategory {
  id: number
  name: string
  items: PublicMenuItem[]
}

export interface PublicMenu {
  restaurantName: string
  branchName: string
  tableNumber: string
  categories: PublicMenuCategory[]
}