import type { AxiosResponse } from 'axios'
import type { ApiResponse } from '../types/auth'
import type {
  CategoryPayload,
  MenuCategory,
  MenuItem,
  MenuItemPayload,
  PublicMenu,
  UploadSignature,
} from '../types/menu'
import type {
  Branch,
  BranchPayload,
  CreateRestaurantPayload,
  CreateTablePayload,
  PublicTableInfo,
  Restaurant,
  TableItem,
} from '../types/restaurant'
import { api } from './client'

async function unwrap<T>(request: Promise<AxiosResponse<ApiResponse<T>>>): Promise<T> {
  const response = await request
  return response.data.data
}

export const adminApi = {
  listRestaurants: () =>
    unwrap(api.get<ApiResponse<Restaurant[]>>('/api/admin/restaurants')),
  createRestaurant: (payload: CreateRestaurantPayload) =>
    unwrap(api.post<ApiResponse<Restaurant>>('/api/admin/restaurants', payload)),
}

export const ownerApi = {
  listBranches: () => unwrap(api.get<ApiResponse<Branch[]>>('/api/owner/branches')),
  createBranch: (payload: BranchPayload) =>
    unwrap(api.post<ApiResponse<Branch>>('/api/owner/branches', payload)),

  listTables: (branchId?: number) =>
    unwrap(
      api.get<ApiResponse<TableItem[]>>('/api/owner/tables', {
        params: branchId ? { branchId } : undefined,
      }),
    ),
  createTable: (payload: CreateTablePayload) =>
    unwrap(api.post<ApiResponse<TableItem>>('/api/owner/tables', payload)),
  setTableActive: (id: number, active: boolean) =>
    unwrap(api.patch<ApiResponse<TableItem>>(`/api/owner/tables/${id}/active`, { active })),
  regenerateQr: (id: number) =>
    unwrap(api.post<ApiResponse<TableItem>>(`/api/owner/tables/${id}/regenerate-qr`)),

  // The QR image needs the Authorization header, so we fetch it as a blob
  fetchQrPng: async (id: number, size = 600): Promise<Blob> => {
    const response = await api.get<Blob>(`/api/owner/tables/${id}/qr`, {
      params: { size },
      responseType: 'blob',
    })
    return response.data
  },
}

export const menuApi = {
  listCategories: () =>
    unwrap(api.get<ApiResponse<MenuCategory[]>>('/api/owner/menu/categories')),
  createCategory: (payload: CategoryPayload) =>
    unwrap(api.post<ApiResponse<MenuCategory>>('/api/owner/menu/categories', payload)),
  setCategoryActive: (id: number, active: boolean) =>
    unwrap(
      api.patch<ApiResponse<MenuCategory>>(`/api/owner/menu/categories/${id}/active`, { active }),
    ),

  listItems: () => unwrap(api.get<ApiResponse<MenuItem[]>>('/api/owner/menu/items')),
  createItem: (payload: MenuItemPayload) =>
    unwrap(api.post<ApiResponse<MenuItem>>('/api/owner/menu/items', payload)),
  updateItem: (id: number, payload: MenuItemPayload) =>
    unwrap(api.put<ApiResponse<MenuItem>>(`/api/owner/menu/items/${id}`, payload)),
  setItemAvailable: (id: number, available: boolean) =>
    unwrap(
      api.patch<ApiResponse<MenuItem>>(`/api/owner/menu/items/${id}/available`, { available }),
    ),
  archiveItem: (id: number) =>
    unwrap(api.delete<ApiResponse<null>>(`/api/owner/menu/items/${id}`)),
}

export const uploadApi = {
  getSignature: () =>
    unwrap(api.post<ApiResponse<UploadSignature>>('/api/owner/uploads/signature')),
}

export const publicApi = {
  getTableInfo: (token: string) =>
    unwrap(api.get<ApiResponse<PublicTableInfo>>(`/api/public/tables/${token}`)),
  getMenu: (token: string) =>
    unwrap(api.get<ApiResponse<PublicMenu>>(`/api/public/menu/${token}`)),
}