import request from './request';
import type { ApiResponse, CartItem } from '@/types/models';

export function getCart() {
  return request.get<ApiResponse<CartItem[]>>('/cart');
}

export function addToCart(data: { productId: number; quantity: number }) {
  return request.post<ApiResponse<CartItem>>('/cart', data);
}

export function updateCartItem(id: number, data: { quantity: number }) {
  return request.put<ApiResponse<CartItem>>(`/cart/${id}`, data);
}

export function removeCartItem(id: number) {
  return request.delete<ApiResponse<null>>(`/cart/${id}`);
}

export function clearCart() {
  return request.delete<ApiResponse<null>>('/cart');
}
