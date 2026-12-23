export type Role =
  | 'SUPER_ADMIN'
  | 'OWNER'
  | 'KITCHEN'
  | 'WAITER'
  | 'CASHIER'
  | 'CUSTOMER'

export interface UserInfo {
  id: number
  fullName: string
  email: string
  role: Role
  restaurantId: number | null
}

export interface TokenResponse {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresInSeconds: number
  user: UserInfo
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  timestamp: string
}