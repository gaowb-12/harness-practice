<p align="center">
  <img src="https://img.shields.io/badge/Vue-3.5+-4FC08D?style=flat-square&logo=vuedotjs" alt="Vue" />
  <img src="https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=flat-square&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Element_Plus-2.x-409EFF?style=flat-square" alt="Element Plus" />
  <img src="https://img.shields.io/badge/NestJS-11.x-E0234E?style=flat-square&logo=nestjs" alt="NestJS" />
  <img src="https://img.shields.io/badge/Docker-✓-2496ED?style=flat-square&logo=docker" alt="Docker" />
  <img src="https://img.shields.io/badge/License-MIT-red?style=flat-square" alt="License" />
</p>

<h1 align="center">Simple E-Commerce Platform</h1>

<p align="center">
  <strong>简易电商平台 · 前后端协同 · Harness Engineering 驱动</strong><br/>
  <sub>需求设计 → TDD 开发 → 自动化测试 → Docker 部署</sub>
</p>

---

## 架构总览

```
┌─────────────────────────────────────────────────────────────┐
│                    Simple E-Commerce                         │
├───────────────────────┬─────────────────────────────────────┤
│     front-end/        │          back-end/                   │
│   Vue 3 + TS +        │   NestJS + MVC +                    │
│   Element Plus         │   PostgreSQL + JWT                  │
├───────────────────────┴─────────────────────────────────────┤
│                 Docker Compose (统一部署)                     │
└─────────────────────────────────────────────────────────────┘
```

| 层级 | 技术 | 说明 |
|------|------|------|
| **前端** | Vue 3.5+ · TypeScript · Element Plus · Pinia · Vite | SPA 单页应用 |
| **后端** | NestJS 11+ · TypeScript · Prisma ORM · PostgreSQL | RESTful API |
| **质量** | ESLint · Prettier · Vitest · Jest · SuperTest | TDD 测试驱动 |
| **部署** | Docker · Docker Compose · Nginx | 容器化部署 |

---

## 功能模块

| 模块 | 前端页面 | 后端服务 | 状态 |
|------|----------|----------|------|
| 用户认证 | 登录/注册/个人信息 | Auth Module (JWT) | ⏳ 待开发 |
| 产品推荐 | 产品列表/搜索/详情 | Product Module | ⏳ 待开发 |
| 购物车 | 购物车管理 | Cart Module | ⏳ 待开发 |
| 我的订单 | 订单列表/详情 | Order Module | ⏳ 待开发 |

---

## 快速开始

### 环境要求

- Node.js ≥ 18
- Docker & Docker Compose
- PostgreSQL 15+ (或使用 Docker)

### 本地开发

```bash
# 1. 安装依赖
cd front-end && npm install
cd back-end && npm install

# 2. 启动后端 (新终端)
cd back-end && npm run start:dev
# → http://localhost:3000
# → Swagger API 文档: http://localhost:3000/api

# 3. 启动前端 (新终端)
cd front-end && npm run dev
# → http://localhost:5173
```

### Docker 部署

```bash
# 一键启动所有服务
docker-compose up -d

# 查看状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

---

## 项目结构

```
harness/
├── front-end/                       # 前端 Vue3 项目
│   ├── src/
│   │   ├── views/                   # 页面级组件
│   │   │   ├── home/                #   首页/产品推荐
│   │   │   ├── cart/                #   购物车
│   │   │   ├── orders/              #   我的订单
│   │   │   └── profile/             #   个人信息
│   │   ├── components/              # 可复用组件
│   │   ├── stores/                  # Pinia 状态管理
│   │   ├── api/                     # API 请求封装
│   │   ├── router/                  # Vue Router 路由
│   │   └── utils/                   # 工具函数
│   ├── Dockerfile
│   └── package.json
├── back-end/                        # 后端 NestJS 项目
│   ├── src/
│   │   ├── modules/                 # 业务模块
│   │   │   ├── auth/                #   认证模块
│   │   │   ├── product/             #   产品模块
│   │   │   ├── cart/                #   购物车模块
│   │   │   └── order/               #   订单模块
│   │   ├── common/                  # 公共组件
│   │   │   ├── guards/              #   守卫 (JWT)
│   │   │   ├── filters/             #   异常过滤器
│   │   │   └── interceptors/        #   拦截器
│   │   └── config/                  # 配置
│   ├── prisma/                      # Prisma ORM
│   │   └── schema.prisma            # 数据库模型
│   ├── Dockerfile
│   └── package.json
├── docker/                          # Docker 配置
│   └── nginx.conf
├── docker-compose.yml               # 服务编排
├── .harness/                        # Harness Engineering 体系
│   ├── agents/                      # Agent 角色定义
│   ├── rules/                       # 编码规范
│   ├── skills/                      # 技能 SOP
│   ├── tools/                       # Quality Gates 工具
│   ├── wiki/                        # 业务知识库
│   ├── changes/                     # 变更记录
│   └── progress.md                  # 项目进度
├── CLAUDE.md                        # AI 工作约束
└── README.md                        # 本文件
```

---

## Harness Engineering 工作流

本项目遵循 Harness Engineering 10 阶段流水线：

```
0. 项目初始化 → 1. 需求设计 → 2. 数据库设计 → 3. API 设计
→ 4. 后端开发(TDD) → 5. 前端开发(TDD) → 6. 前后端联调
→ 7. 集成测试 → 8. 预览验证 → 9. 性能优化 → 10. Docker部署上线
```

详细工作流见 `.harness/agents/owner.harness/workflow.md`

---

<p align="center">
  <sub>Made with Harness Engineering · MIT License</sub>
</p>
