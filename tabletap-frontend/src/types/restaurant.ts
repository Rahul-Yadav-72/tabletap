export interface Restaurant {
  id: number
  name: string
  slug: string
  gstin: string | null
  active: boolean
  createdAt: string
}

export interface CreateRestaurantPayload {
  restaurantName: string
  gstin: string
  ownerName: string
  ownerEmail: string
  ownerPassword: string
}

export interface Branch {
  id: number
  name: string
  address: string | null
  phone: string | null
  active: boolean
}

export interface BranchPayload {
  name: string
  address: string
  phone: string
}

export interface TableItem {
  id: number
  branchId: number
  branchName: string
  tableNumber: string
  capacity: number
  active: boolean
  qrUrl: string
}

export interface CreateTablePayload {
  branchId: number
  tableNumber: string
  capacity: number
}

export interface PublicTableInfo {
  restaurantName: string
  restaurantSlug: string
  branchName: string
  tableNumber: string
}