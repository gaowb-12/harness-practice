import request from './request';
import type { ApiResponse, PaginatedData, Product } from '@/types/models';

export function getProductList(params: {
  page?: number;
  pageSize?: number;
  keyword?: string;
  categoryId?: number;
}) {
  return request.get<ApiResponse<PaginatedData<Product>>>('/products', { params });
}

export function getProductDetail(id: number) {
  return request.get<ApiResponse<Product>>(`/products/${id}`);
}

export function getCategories() {
  return request.get<ApiResponse<{ id: number; name: string }[]>>('/products/categories');
}
