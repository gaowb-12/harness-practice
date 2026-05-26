# TypeScript Style - TypeScript 编码规范

## 基本原则

- **strict 模式**: tsconfig.json 中 `strict: true`
- **禁止 any**: 除非有充分理由并添加注释说明
- **interface-first**: 优先使用 interface 定义数据结构
- **类型推导**: 在能推导的地方不用显式声明

## 命名规范

| 类型 | 规范 | 示例 |
|------|------|------|
| 变量 | camelCase | `userName`, `isLoading`, `productList` |
| 函数 | camelCase | `fetchProducts`, `handleClick` |
| 接口/类型 | PascalCase | `Product`, `ApiResponse<T>`, `UserInfo` |
| 枚举 | PascalCase | `OrderStatus`, `UserRole` |
| 枚举成员 | UPPER_SNAKE | `OrderStatus.PENDING` |
| 常量 | UPPER_SNAKE | `API_BASE_URL`, `PAGE_SIZE` |
| 类 | PascalCase | `AuthService`, `JwtStrategy` |
| 私有成员 | _前缀 (或 private) | `_internalState` |

## 类型定义

### interface vs type

```typescript
// 对象结构 → interface
interface Product {
  id: number;
  name: string;
  price: number;
  cover: string;
}

// 联合类型 / 函数签名 → type
type OrderStatus = 'pending' | 'paid' | 'shipped' | 'received';
type ApiCallback<T> = (data: T) => void;
```

### API 响应类型

```typescript
// 统一响应格式
interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// 分页数据
interface PaginatedData<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

// 使用
type ProductListResponse = ApiResponse<PaginatedData<Product>>;
```

### DTO 定义 (后端)

```typescript
import { IsString, IsNumber, IsOptional, Min, Max } from 'class-validator';

export class CreateProductDto {
  @IsString()
  name: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsString()
  description?: string;
}
```

## 函数规范

### 异步处理

```typescript
// 前端: async/await + try-catch
async function fetchProducts(params: ProductQuery): Promise<Product[]> {
  try {
    const res = await api.get<ProductListResponse>('/products', { params });
    return res.data.data.list;
  } catch (err) {
    ElMessage.error('获取产品列表失败');
    throw err;
  }
}

// 后端: async/await + NestJS 异常
async findOne(id: number): Promise<Product> {
  const product = await this.prisma.product.findUnique({ where: { id } });
  if (!product) {
    throw new NotFoundException(`Product #${id} not found`);
  }
  return product;
}
```

### 参数与返回值

```typescript
// ✅ 参数有类型，返回值有类型
function calculateTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// ❌ 禁止: 无类型
function calculateTotal(items): any {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
```

## 错误处理

### 前端

```typescript
// Axios 拦截器统一处理
import axios from 'axios';

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
});

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    const { code, message } = response.data;
    if (code !== 0) {
      ElMessage.error(message);
      return Promise.reject(new Error(message));
    }
    return response;
  },
  (error) => {
    ElMessage.error('网络请求失败');
    return Promise.reject(error);
  },
);
```

### 后端

```typescript
// NestJS 异常过滤器
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const status =
      exception instanceof HttpException ? exception.getStatus() : 500;

    response.status(status).json({
      code: status,
      message: exception instanceof Error ? exception.message : '服务器错误',
      data: null,
    });
  }
}
```

## 禁止事项

```typescript
// ❌ 禁止: any
function process(data: any): any { return data; }

// ❌ 禁止: 隐式 any
function process(data) { return data; }

// ❌ 禁止: console.log
console.log('debug:', data);

// ❌ 禁止: 非空断言 (!) 滥用
const name = user!.name!;  // 仅在确定非空时使用

// ❌ 禁止: 直接修改参数
function addItem(list: Item[], item: Item) {
  list.push(item);  // 可能产生副作用
}
// ✅ 返回新数组
function addItem(list: Item[], item: Item): Item[] {
  return [...list, item];
}

// ❌ 禁止: 魔法数字
if (status === 3) { }
// ✅ 使用枚举
if (status === OrderStatus.SHIPPED) { }
```

## NestJS 特定规范

### Controller 规范

```typescript
@Controller('products')
@ApiTags('Products')
@UseGuards(JwtAuthGuard)
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  @ApiOperation({ summary: '获取产品列表' })
  async findAll(@Query() query: ProductQueryDto): Promise<ApiResponse<Product[]>> {
    const data = await this.productService.findAll(query);
    return { code: 0, message: 'success', data };
  }
}
```

### Service 规范

```typescript
@Injectable()
export class ProductService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ProductQueryDto): Promise<Product[]> {
    return this.prisma.product.findMany({
      where: { categoryId: query.categoryId },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    });
  }
}
```

## 检查清单

- [ ] tsconfig strict: true
- [ ] 无 any 类型 (或已加注释说明)
- [ ] 函数有明确的参数和返回值类型
- [ ] API 响应有统一的类型定义
- [ ] 使用 interface 优先
- [ ] 无 console.log
- [ ] 无魔法数字
- [ ] 异步调用有错误处理
