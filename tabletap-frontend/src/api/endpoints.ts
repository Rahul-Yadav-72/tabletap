import type { AxiosResponse } from 'axios'
import type { ApiResponse } from '../types/auth'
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

export const publicApi = {
  getTableInfo: (token: string) =>
    unwrap(api.get<ApiResponse<PublicTableInfo>>(`/api/public/tables/${token}`)),
}