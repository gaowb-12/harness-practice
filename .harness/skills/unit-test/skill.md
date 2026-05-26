# Unit Test Skill - TDD 单元测试技能

## 目标

以测试驱动开发 (TDD) 方式，确保前后端代码质量和可维护性。

## 触发场景

- 阶段 4-5 (TDD 开发)
- 提交代码前自检
- 发现 bug 后编写复现测试

## TDD 核心循环

```
┌──────────────────────────┐
│    Red-Green-Refactor     │
├──────────────────────────┤
│  1. RED:    写一个失败的测试      │
│       ↓                       │
│  2. GREEN:  写最少代码通过测试   │
│       ↓                       │
│  3. REFACTOR: 重构代码         │
│       ↓                       │
│  循环直到功能完成              │
└──────────────────────────┘
```

## 后端测试 (Jest + Supertest)

### 工具链

- Jest: 测试框架
- Supertest: HTTP 测试
- Prisma Mock: 数据库 Mock

### Service 单元测试

```typescript
// modules/product/product.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ProductService } from './product.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('ProductService', () => {
  let service: ProductService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        {
          provide: PrismaService,
          useValue: {
            product: {
              findMany: jest.fn(),
              findUnique: jest.fn(),
              count: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<ProductService>(ProductService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('findAll', () => {
    it('should return paginated products', async () => {
      const mockProducts = [
        { id: 1, name: '商品A', price: 100 },
        { id: 2, name: '商品B', price: 200 },
      ];

      jest.spyOn(prisma.product, 'findMany').mockResolvedValue(mockProducts);
      jest.spyOn(prisma.product, 'count').mockResolvedValue(2);

      const result = await service.findAll({ page: 1, pageSize: 10 });

      expect(result.code).toBe(0);
      expect(result.data.list).toHaveLength(2);
      expect(result.data.total).toBe(2);
    });

    it('should return empty list when no products', async () => {
      jest.spyOn(prisma.product, 'findMany').mockResolvedValue([]);
      jest.spyOn(prisma.product, 'count').mockResolvedValue(0);

      const result = await service.findAll({ page: 1, pageSize: 10 });

      expect(result.data.list).toHaveLength(0);
      expect(result.data.total).toBe(0);
    });
  });
});
```

### Controller 测试

```typescript
// modules/product/product.controller.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { ProductModule } from './product.module';

describe('ProductController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [ProductModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/api/v1/products (GET)', () => {
    return request(app.getHttpServer())
      .get('/api/v1/products?page=1&pageSize=10')
      .expect(200)
      .expect((res) => {
        expect(res.body.code).toBe(0);
        expect(Array.isArray(res.body.data.list)).toBe(true);
      });
  });
});
```

## 前端测试 (Vitest + Vue Test Utils)

### 工具链

- Vitest: 测试框架
- @vue/test-utils: Vue 组件测试
- jsdom: DOM 模拟环境

### Composable 测试

```typescript
// composables/__tests__/useCart.spec.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useCartStore } from '@/stores/cart';

describe('useCartStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('should add item to cart', () => {
    const cart = useCartStore();
    const product = { id: 1, name: '商品A', price: 100 };

    cart.addItem(product);

    expect(cart.items).toHaveLength(1);
    expect(cart.items[0].quantity).toBe(1);
    expect(cart.totalCount).toBe(1);
  });

  it('should increase quantity for existing item', () => {
    const cart = useCartStore();
    cart.addItem({ id: 1, name: '商品A', price: 100 });
    cart.addItem({ id: 1, name: '商品A', price: 100 });

    expect(cart.items).toHaveLength(1);
    expect(cart.items[0].quantity).toBe(2);
  });

  it('should calculate total price correctly', () => {
    const cart = useCartStore();
    cart.addItem({ id: 1, name: 'A', price: 100 });
    cart.addItem({ id: 2, name: 'B', price: 200 });

    expect(cart.totalPrice).toBe(300);
  });

  it('should remove item from cart', () => {
    const cart = useCartStore();
    cart.addItem({ id: 1, name: 'A', price: 100 });
    cart.removeItem(1);

    expect(cart.items).toHaveLength(0);
  });
});
```

### 组件测试

```typescript
// components/product/__tests__/ProductCard.spec.ts
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ProductCard from '../ProductCard.vue';

describe('ProductCard', () => {
  const mockProduct = {
    id: 1,
    name: '测试商品',
    price: 99.9,
    cover: 'https://example.com/img.jpg',
  };

  it('renders product name and price', () => {
    const wrapper = mount(ProductCard, {
      props: { product: mockProduct },
    });

    expect(wrapper.text()).toContain('测试商品');
    expect(wrapper.text()).toContain('99.9');
  });

  it('emits select event when clicked', async () => {
    const wrapper = mount(ProductCard, {
      props: { product: mockProduct },
    });

    await wrapper.trigger('click');

    expect(wrapper.emitted('select')).toBeTruthy();
    expect(wrapper.emitted('select')![0]).toEqual([mockProduct]);
  });
});
```

## 测试策略

| 测试层级 | 前端工具 | 后端工具 | 覆盖率要求 |
|----------|----------|----------|------------|
| 单元测试 | Vitest | Jest | ≥ 80% |
| 组件测试 | @vue/test-utils | - | 核心组件 |
| Service 测试 | - | Jest | ≥ 80% |
| API 测试 | - | Supertest | 所有端点 |
| E2E | Playwright | - | 核心流程 |

## 运行测试

```bash
# 前端测试
cd front-end
npx vitest                    # 运行测试
npx vitest --coverage         # 带覆盖率

# 后端测试
cd back-end
npx jest                      # 运行测试
npx jest --coverage           # 带覆盖率

# E2E 测试
cd front-end
npx playwright test
```

## 产出清单

- [ ] 测试文件创建 (.spec.ts)
- [ ] 正向流程测试覆盖
- [ ] 边界条件测试覆盖
- [ ] 错误路径测试覆盖
- [ ] 测试全部通过
- [ ] 覆盖率 ≥ 80%

## 相关规范

- rules/ts-style.md
