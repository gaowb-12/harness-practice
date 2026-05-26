import request from './request';
import type { ApiResponse, Address } from '@/types/models';

export function getAddressList() {
  return request.get<ApiResponse<Address[]>>('/addresses');
}

export function createAddress(data: Omit<Address, 'id'>) {
  return request.post<ApiResponse<Address>>('/addresses', data);
}

export function updateAddress(id: number, data: Partial<Address>) {
  return request.put<ApiResponse<Address>>(`/addresses/${id}`, data);
}

export function deleteAddress(id: number) {
  return request.delete<ApiResponse<null>>(`/addresses/${id}`);
}
