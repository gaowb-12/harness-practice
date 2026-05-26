# Project Structure - 项目结构规范

## 顶层目录结构

```
harness/                            # Git 仓库根目录
├── front-end/                      # Vue 3 + TypeScript + Element Plus
├── back-end/                       # NestJS + Prisma + PostgreSQL
├── docker/                         # Docker 配置文件
│   └── nginx.conf                  # Nginx 反向代理配置
├── docker-compose.yml              # 服务编排
├── .harness/                       # Harness Engineering 体系
├── CLAUDE.md                       # AI 工作约束
└── README.md                       # 项目说明
```

## front-end/ 目录结构

```
front-end/
├── src/
│   ├── views/                      # 页面级组件 (路由对应)
│   │   ├── home/                   #   首页/产品推荐
│   │   │   └── index.vue
│   │   ├── product/                #   产品详情
│   │   │   ├── detail.vue
│   │   │   └── search.vue
│   │   ├── cart/                   #   购物车
│   │   │   └── index.vue
│   │   ├── orders/                 #   我的订单
│   │   │   ├── list.vue
│   │   │   └── detail.vue
│   │   └── profile/               #   个人信息
│   │       ├── index.vue
│   │       └── address.vue
│   ├── components/                 # 可复用组件
│   │   ├── common/                 #   通用组件 (Header, Footer)
│   │   ├── product/                #   产品相关 (ProductCard)
│   │   └── layout/                 #   布局组件
│   ├── stores/                     # Pinia 状态管理
│   │   ├── auth.ts                 #   认证状态
│   │   ├── cart.ts                 #   购物车状态
│   │   └── product.ts              #   产品状态
│   ├── api/                        # API 请求层
│   │   ├── request.ts              #   Axios 封装 (拦截器)
│   │   ├── auth.ts                 #   认证 API
│   │   ├── product.ts              #   产品 API
│   │   ├── cart.ts                 #   购物车 API
│   │   └── order.ts                #   订单 API
│   ├── router/                     # Vue Router
│   │   └── index.ts                #   路由配置
│   ├── utils/                      # 工具函数
│   │   ├── format.ts               #   格式化 (价格/日期)
│   │   └── validate.ts             #   校验工具
│   ├── styles/                     # 全局样式
│   │   ├── variables.scss          #   SCSS 变量
│   │   └── global.scss             #   全局样式
│   ├── types/                      # TypeScript 类型定义
│   │   ├── api.d.ts                #   API 响应类型
│   │   └── models.d.ts             #   业务模型类型
│   ├── App.vue                     # 根组件
│   └── main.ts                     # 入口文件
├── public/                         # 静态资源
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
└── Dockerfile
```

## back-end/ 目录结构

```
back-end/
├── src/
│   ├── modules/                    # 业务模块 (NestJS Module)
│   │   ├── auth/                   #   认证模块
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── dto/
│   │   │   │   ├── login.dto.ts
│   │   │   │   └── register.dto.ts
│   │   │   └── strategies/
│   │   │       └── jwt.strategy.ts
│   │   ├── product/                #   产品模块
│   │   │   ├── product.controller.ts
│   │   │   ├── product.service.ts
│   │   │   ├── product.module.ts
│   │   │   └── dto/
│   │   ├── cart/                   #   购物车模块
│   │   │   ├── cart.controller.ts
│   │   │   ├── cart.service.ts
│   │   │   ├── cart.module.ts
│   │   │   └── dto/
│   │   └── order/                  #   订单模块
│   │       ├── order.controller.ts
│   │       ├── order.service.ts
│   │       ├── order.module.ts
│   │       └── dto/
│   ├── common/                     # 公共组件
│   │   ├── guards/                 #   守卫
│   │   │   └── jwt-auth.guard.ts
│   │   ├── filters/                #   异常过滤器
│   │   │   └── http-exception.filter.ts
│   │   ├── interceptors/           #   拦截器
│   │   │   └── transform.interceptor.ts
│   │   └── decorators/             #   自定义装饰器
│   │       └── current-user.decorator.ts
│   ├── config/                     # 配置
│   │   ├── database.config.ts
│   │   └── jwt.config.ts
│   ├── app.module.ts               # 根模块
│   └── main.ts                     # 入口文件
├── prisma/
│   └── schema.prisma               # 数据库模型
├── test/                           # E2E 测试
│   └── app.e2e-spec.ts
├── nest-cli.json
├── tsconfig.json
├── package.json
└── Dockerfile
```

## 文件命名规范

### 前端

| 类型 | 规范 | 示例 |
|------|------|------|
| Vue 组件 | PascalCase | `ProductCard.vue`, `CartList.vue` |
| 页面目录 | kebab-case | `product-detail/`, `user-profile/` |
| TypeScript 文件 | kebab-case | `format-date.ts`, `auth-store.ts` |
| 类型定义 | kebab-case | `api.d.ts`, `models.d.ts` |

### 后端

| 类型 | 规范 | 示例 |
|------|------|------|
| NestJS 模块 | kebab-case 目录 | `product/`, `cart/` |
| Controller/Service/Module | 按 NestJS 约定 | `product.controller.ts` |
| DTO | kebab-case | `create-product.dto.ts` |

## 层级限制

| 目录 | 嵌套层级 | 说明 |
|------|----------|------|
| views | 1-2 层 | 页面可包含子页面 |
| components | 1-2 层 | 组件可按功能分组 |
| modules (NestJS) | 1 层 | 模块直接放 modules 下 |
| api/ | 1 层 | 扁平化，按功能文件 |
| stores/ | 1 层 | 扁平化，按功能文件 |

## 导入路径规范

### 前端

```typescript
// 使用 @ 别名指向 src/
import { useAuthStore } from '@/stores/auth';
import ProductCard from '@/components/product/ProductCard.vue';
import { getProductList } from '@/api/product';
```

### 后端

```typescript
// 使用相对路径导入 NestJS 模块
import { AuthService } from '../auth/auth.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
```

## 新建页面流程 (前端)

1. 在 views/ 下创建页面目录
2. 创建 index.vue (或命名页面文件)
3. 在 router/index.ts 中注册路由
4. 参考 skills/page-scaffold/ 的 SOP

## 新建模块流程 (后端)

1. 使用 `nest g module modules/[name]` 生成模块
2. 创建 controller, service, dto
3. 在 app.module.ts 中注册
4. 参考 skills/api-integration/ 的 SOP
