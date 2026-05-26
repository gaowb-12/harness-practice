# API Integration Skill - 全栈 API 集成技能

## 目标

规范、快速地完成前后端 API 对接，确保接口一致性。

## 触发场景

- 对接后端接口时
- 新增业务模块时
- 前后端联调时

## SOP 流程

### 阶段 1: 接口确认

**获取/创建接口文档:**
- 查看后端 Swagger 文档: `http://localhost:3000/api`
- 确认接口 URL、请求方式、参数、响应格式、错误码

**接口确认清单:**
```
- [ ] URL 格式符合 RESTful 规范
- [ ] 请求方式正确 (GET/POST/PUT/DELETE)
- [ ] DTO 参数类型和必填项确认
- [ ] 响应数据结构确认 (统一格式 {code, message, data})
- [ ] 错误码列表确认
- [ ] JWT 鉴权需求确认
```

**Human-in-the-Loop:** 必须与后端确认接口签名 (阶段 3 Gate)

### 阶段 2: 后端实现 (NestJS)

#### Controller

```typescript
@Controller('products')
@ApiTags('Products')
@UseGuards(JwtAuthGuard)
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  @ApiOperation({ summary: '获取产品列表' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'keyword', required: false })
  async findAll(@Query() query: ProductQueryDto) {
    return this.productService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取产品详情' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productService.findOne(id);
  }
}
```

#### Service

```typescript
@Injectable()
export class ProductService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ProductQueryDto): Promise<ApiResponse<Product[]>> {
    const { page = 1, pageSize = 10, keyword } = query;

    const [list, total] = await Promise.all([
      this.prisma.product.findMany({
        where: keyword ? { name: { contains: keyword } } : undefined,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.product.count(),
    ]);

    return {
      code: 0,
      message: 'success',
      data: { list, total, page, pageSize },
    };
  }
}
```

#### DTO (class-validator)

```typescript
import { IsOptional, IsString, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ProductQueryDto {
  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ description: '搜索关键词' })
  @IsOptional()
  @IsString()
  keyword?: string;
}
```

### 阶段 3: 前端实现 (Vue 3)

#### API 请求封装

```typescript
// api/request.ts
import axios from 'axios';
import { useAuthStore } from '@/stores/auth';
import router from '@/router';
import { ElMessage } from 'element-plus';

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1',
  timeout: 10000,
});

// 请求拦截器: 注入 JWT Token
request.interceptors.request.use((config) => {
  const authStore = useAuthStore();
  if (authStore.token) {
    config.headers.Authorization = `Bearer ${authStore.token}`;
  }
  return config;
});

// 响应拦截器: 统一错误处理
request.interceptors.response.use(
  (response) => {
    const { code, message } = response.data;
    if (code !== 0) {
      ElMessage.error(message || '请求失败');
      if (code === 40101 || code === 40102) {
        const authStore = useAuthStore();
        authStore.logout();
        router.push('/login');
      }
      return Promise.reject(new Error(message));
    }
    return response;
  },
  (error) => {
    ElMessage.error('网络请求失败，请检查网络连接');
    return Promise.reject(error);
  },
);

export default request;
```

#### API 服务层

```typescript
// api/product.ts
import request from './request';
import type { ApiResponse, PaginatedData, Product } from '@/types/models';

export function getProductList(params: {
  page?: number;
  pageSize?: number;
  keyword?: string;
}) {
  return request.get<ApiResponse<PaginatedData<Product>>>('/products', { params });
}

export function getProductDetail(id: number) {
  return request.get<ApiResponse<Product>>(`/products/${id}`);
}
```

#### 页面中使用

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getProductList } from '@/api/product';
import type { Product } from '@/types/models';

const products = ref<Product[]>([]);
const loading = ref(false);

async function fetchProducts() {
  loading.value = true;
  try {
    const res = await getProductList({ page: 1, pageSize: 10 });
    products.value = res.data.data.list;
  } catch (err) {
    // 拦截器已处理错误提示
  } finally {
    loading.value = false;
  }
}

onMounted(() => fetchProducts());
</script>
```

### 阶段 4: 联调验证

```bash
# 1. 启动后端
cd back-end && npm run start:dev

# 2. 验证 Swagger 文档
open http://localhost:3000/api

# 3. 启动前端
cd front-end && npm run dev

# 4. 打开浏览器验证功能
open http://localhost:5173
```

**验证清单:**
- [ ] 接口请求/响应格式一致
- [ ] 错误码处理正确
- [ ] JWT Token 传递正确
- [ ] CORS 跨域正常
- [ ] Loading 状态正常
- [ ] 空数据状态处理
- [ ] 网络错误处理

## 产出清单

- [ ] 后端 Controller + Service + DTO 实现
- [ ] Swagger 文档完整
- [ ] 前端 API 服务层实现
- [ ] 页面集成完成
- [ ] 错误处理正确 (双向)
- [ ] 联调验证通过

## 相关规范

- rules/api-contract.md
- rules/ts-style.md
