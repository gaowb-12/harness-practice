# API Contract - 前后端接口约定

## 接口规范

### URL 规范

```
http://localhost:3000/api/v1/{resource}[/{id}][/{action}]
```

| 操作 | 方法 | 路径 | 示例 |
|------|------|------|------|
| 列表 | GET | /{resource} | GET /api/v1/products?page=1&size=10 |
| 详情 | GET | /{resource}/:id | GET /api/v1/products/1 |
| 创建 | POST | /{resource} | POST /api/v1/orders |
| 更新 | PUT/PATCH | /{resource}/:id | PUT /api/v1/orders/1 |
| 删除 | DELETE | /{resource}/:id | DELETE /api/v1/cart/1 |
| 动作 | POST | /{resource}/:action | POST /api/v1/auth/login |

## 统一响应格式

### 成功响应

```json
{
  "code": 0,
  "message": "success",
  "data": {
    // 业务数据
  }
}
```

### 分页成功响应

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [],
    "total": 100,
    "page": 1,
    "pageSize": 10
  }
}
```

### 错误响应

```json
{
  "code": 40001,
  "message": "参数错误: name 不能为空",
  "data": null
}
```

### 对应 TypeScript 类型

```typescript
interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

interface PaginatedData<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}
```

## 错误码规范

| 错误码 | HTTP 状态码 | 含义 | 前端处理 |
|--------|-------------|------|----------|
| 0 | 200 | 成功 | - |
| 40001 | 400 | 参数校验失败 | 提示用户修正输入 |
| 40101 | 401 | 未登录/Token过期 | 清除 token，跳转登录页 |
| 40102 | 401 | Token无效 | 清除 token，跳转登录页 |
| 40301 | 403 | 无权限 | 提示"无权操作" |
| 40401 | 404 | 资源不存在 | 提示"数据不存在" |
| 40901 | 409 | 资源冲突 | 提示冲突信息 |
| 50001 | 500 | 服务器内部错误 | 提示"系统繁忙，请稍后重试" |

## 鉴权方案

### JWT Bearer Token

```
Authorization: Bearer <token>
```

### 前端 Token 管理

```typescript
// api/request.ts
import axios from 'axios';
import { useAuthStore } from '@/stores/auth';
import router from '@/router';

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
});

// 请求拦截器: 注入 Token
request.interceptors.request.use((config) => {
  const authStore = useAuthStore();
  if (authStore.token) {
    config.headers.Authorization = `Bearer ${authStore.token}`;
  }
  return config;
});

// 响应拦截器: 处理 401
request.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const authStore = useAuthStore();
      authStore.logout();
      router.push('/login');
    }
    return Promise.reject(error);
  },
);
```

### 后端 JWT Guard

```typescript
// common/guards/jwt-auth.guard.ts
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
```

## 电商模块 API 清单

### Auth - 认证模块

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| POST | /api/v1/auth/register | 注册 | 否 |
| POST | /api/v1/auth/login | 登录 | 否 |
| GET | /api/v1/auth/profile | 获取用户信息 | 是 |
| PUT | /api/v1/auth/profile | 更新个人信息 | 是 |

### Product - 产品模块

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| GET | /api/v1/products | 产品列表 (分页/搜索) | 否 |
| GET | /api/v1/products/:id | 产品详情 | 否 |
| GET | /api/v1/products/categories | 产品分类 | 否 |

### Cart - 购物车模块

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| GET | /api/v1/cart | 获取购物车 | 是 |
| POST | /api/v1/cart | 添加商品 | 是 |
| PUT | /api/v1/cart/:id | 更新数量 | 是 |
| DELETE | /api/v1/cart/:id | 删除商品 | 是 |
| DELETE | /api/v1/cart | 清空购物车 | 是 |

### Order - 订单模块

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| POST | /api/v1/orders | 创建订单 | 是 |
| GET | /api/v1/orders | 订单列表 | 是 |
| GET | /api/v1/orders/:id | 订单详情 | 是 |
| PUT | /api/v1/orders/:id/cancel | 取消订单 | 是 |

## 接口文档 (Swagger)

每个接口必须包含 Swagger 装饰器：

```typescript
@ApiOperation({ summary: '获取产品列表' })
@ApiQuery({ name: 'page', required: false, type: Number })
@ApiQuery({ name: 'keyword', required: false, type: String })
@ApiResponse({ status: 200, description: '成功', type: ProductListResponse })
@ApiResponse({ status: 400, description: '参数错误' })
@Get()
async findAll(@Query() query: ProductQueryDto) { }
```

Swagger 文档访问: `http://localhost:3000/api`

## 接口文件同步规则

1. **前端** (`front-end/src/api/`): 每个后端模块对应一个 api 文件
2. **类型** (`front-end/src/types/api.d.ts`): 与后端 DTO 保持一致
3. **后端** (`back-end/src/modules/*/dto/`): class-validator 装饰器定义约束

**变更流程:**
```
后端修改 DTO → 更新 Swagger → 通知前端 → 前端更新类型 → 前端更新 api 调用
```

## 检查清单

- [ ] 接口路径符合 RESTful 规范
- [ ] 请求/响应使用统一格式 `{code, message, data}`
- [ ] 错误码定义完整
- [ ] JWT 鉴权方案正确
- [ ] Swagger 文档完整
- [ ] 前端 api/ 类型与后端 DTO 一致
- [ ] 所有请求都有错误处理
