import request from './request';
import type { ApiResponse, PaginatedData, OrderInfo } from '@/types/models';

export function createOrder(data: { addressId: number; cartItemIds: number[] }) {
  return request.post<ApiResponse<OrderInfo>>('/orders', data);
}

export function getOrderList(params: { page?: number; pageSize?: number; status?: string }) {
  return request.get<ApiResponse<PaginatedData<OrderInfo>>>('/orders', { params });
}

export function getOrderDetail(id: number) {
  return request.get<ApiResponse<OrderInfo>>(`/orders/${id}`);
}

export function cancelOrder(id: number) {
  return request.put<ApiResponse<null>>(`/orders/${id}/cancel`);
}

export function payOrder(id: number) {
  return request.put<ApiResponse<null>>(`/orders/${id}/pay`);
}

export function confirmReceive(id: number) {
  return request.put<ApiResponse<null>>(`/orders/${id}/receive`);
}
