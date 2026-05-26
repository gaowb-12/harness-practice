// API 统一响应格式
export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

// 分页数据
export interface PaginatedData<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

// 用户
export interface UserInfo {
  id: number;
  username: string;
  email: string;
  avatar: string;
  createdAt: string;
}

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  userInfo: UserInfo;
}

// 产品
export interface Product {
  id: number;
  name: string;
  price: number;
  cover: string;
  description: string;
  stock: number;
  categoryId: number;
  categoryName: string;
}

// 购物车
export interface CartItem {
  id: number;
  productId: number;
  product: Product;
  quantity: number;
  checked: boolean;
}

// 订单
export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'shipped'
  | 'received'
  | 'cancelled'
  | 'refunding'
  | 'refunded';

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  productCover: string;
  price: number;
  quantity: number;
}

export interface OrderInfo {
  id: number;
  orderNo: string;
  status: OrderStatus;
  totalAmount: number;
  items: OrderItem[];
  address: string;
  createdAt: string;
  updatedAt: string;
}

// 收货地址
export interface Address {
  id: number;
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  isDefault: boolean;
}
