# Project Progress - 项目进度

> 本文件是项目的进度追踪文档，Claude Code 启动后首先读取此文件了解项目状态。

---

## 项目概述

| 字段 | 内容 |
|------|------|
| 项目名称 | 简易电商平台 (Simple E-commerce Platform) |
| 仓库地址 | https://gitee.com/gaojingjun/harness |
| 前端技术栈 | Vue 3 + TypeScript + Element Plus (front-end/) |
| 后端技术栈 | NestJS + MVC + PostgreSQL (back-end/) |
| 部署方案 | Docker + Docker Compose |
| 项目阶段 | 阶段 1 (需求设计 - 准备中) |
| 最后更新 | 2026-05-26 |

---

## 当前阶段状态

### 10 阶段流水线

| 阶段 | 状态 | 完成时间 | 备注 |
|------|------|----------|------|
| 0. 项目初始化 | ✅ 已完成 | 2026-05-26 | Harness 架构从 Mini Program → Full-Stack 转型 |
| 1. 需求设计 | 🔄 进行中 | - | 电商平台需求文档 |
| 2. 数据库设计 | ⏳ 待开始 | - | ER 图 + Prisma Schema |
| 3. API 设计 | ⏳ 待开始 | - | Swagger/OpenAPI 文档 |
| 4. 后端开发(TDD) | ⏳ 待开始 | - | NestJS 模块开发 |
| 5. 前端开发(TDD) | ⏳ 待开始 | - | Vue3 页面开发 |
| 6. 前后端联调 | ⏳ 待开始 | - | API 集成验证 |
| 7. 集成测试 | ⏳ 待开始 | - | E2E + 集成测试 |
| 8. 预览验证 | ⏳ 待开始 | - | 用户预览确认 (HITL) |
| 9. 性能优化 | ⏳ 待开始 | - | Lighthouse + 后端优化 |
| 10. Docker 部署上线 | ⏳ 待开始 | - | CI/CD + 用户发布确认 (HITL) |

### 当前阻塞

| 阻塞项 | 状态 | 说明 |
|--------|------|------|
| 无 | - | 阶段 0 已完成，可进入需求设计 |

---

## 已完成功能

### 阶段 0: Harness 架构转型 (2026-05-26)

将原有微信小程序 Harness 体系完整转型为前后端协同的全栈电商平台。

| 类别 | 文件数 | 说明 |
|------|--------|------|
| Root Files | 4 | CLAUDE.md, README.md, .gitignore, LICENSE |
| Agent 定义 | 5 | role, index_map, workflow, responsibilities, communication |
| 规范文件 | 5 | project-structure, vue-style, css-style, ts-style, api-contract |
| 技能 SOP | 5 | page-scaffold, component-dev, api-integration, unit-test, deploy-verify |
| 工具脚本 | 8 | test-all, check-phase, check-vue-lint, check-component-size, check-api-errors, loader, session-init, README |
| Git Hooks | 2 | pre-commit, install |
| 业务知识 | 5+ | auth, products, cart, orders, profile wiki |
| 变更记录 | 1 | 2026-05-26 |

### 项目骨架 (2026-05-26)

完成前端、后端、Docker 项目骨架搭建。

**前端 (front-end/)**:
- Vue 3 + TypeScript + Element Plus 项目骨架
- 7 个页面: 首页、商品详情、购物车、订单列表、订单详情、个人信息、登录
- 2 个组件: AppHeader、ProductCard
- 2 个 Pinia Store: auth、cart
- 5 个 API 模块: auth、product、cart、order + request 封装
- Vue Router 路由守卫 (JWT 鉴权)

**后端 (back-end/)**:
- NestJS + Prisma + PostgreSQL 项目骨架
- 4 个业务模块: Auth、Product、Cart、Order
- Prisma Schema (7 模型): User、Product、Category、CartItem、Order、OrderItem、Address
- JWT 鉴权 (accessToken + refreshToken)
- Swagger/OpenAPI 文档
- 全局异常过滤器 + 响应拦截器 ({code, message, data})
- 订单创建事务 (创建订单 + 扣库存 + 清购物车)

**部署 (Docker)**:
- docker-compose.yml: PostgreSQL + Backend + Frontend
- front-end/Dockerfile: 多阶段构建 (Node build → Nginx serve)
- back-end/Dockerfile: Node 运行
- docker/nginx.conf: SPA fallback + API 代理 + Gzip

---

## 下一步开发计划

### 电商平台功能模块

| 优先级 | 模块 | 前端页面 | 后端服务 | 说明 |
|--------|------|----------|----------|------|
| P0 | 用户认证 | 登录/注册/个人信息 | Auth Module | JWT 鉴权 |
| P0 | 产品推荐 | 首页/列表/搜索/详情 | Product Module | 商品 CRUD |
| P1 | 购物车 | 购物车管理 | Cart Module | 增删改查 |
| P1 | 我的订单 | 订单列表/详情 | Order Module | 状态流转 |
| P2 | 地址管理 | 个人中心/地址 | Profile Module | 收货地址 |

### 项目结构

```
harness/
├── front-end/          ✅ Vue3 + TS + Element Plus (25 文件)
├── back-end/           ✅ NestJS + Prisma (20 文件)
├── docker/             ✅ nginx.conf
├── docker-compose.yml  ✅ PostgreSQL + Backend + Frontend
└── .harness/           ✅ Harness 全栈流水线体系
```

---

## Harness 体系文件

### 核心约束

| 文件 | 说明 |
|------|------|
| `CLAUDE.md` | Claude/OpenCode 工作约束 - **必须首先读取** |
| `.harness/progress.md` | 本文件 - 项目进度追踪 |

### 四根支柱

| 支柱 | 文件 | 状态 |
|------|------|------|
| 分层架构 | `agents/owner.harness/index_map.md` | ✅ |
| Agent 专业化 | `agents/owner.harness/role.md` | ✅ |
| 持久记忆 | `progress.md`, `changes/`, `wiki/` | ✅ |
| 结构化执行 | `workflow.md`, `tools/` | ✅ |

### 规范文件 (Rules)

| 文件 | 说明 |
|------|------|
| `rules/project-structure.md` | 项目结构规范 (front-end/ + back-end/) |
| `rules/vue-style.md` | Vue 3 SFC 编码规范 |
| `rules/css-style.md` | CSS/SCSS 样式规范 |
| `rules/ts-style.md` | TypeScript 编码规范 |
| `rules/api-contract.md` | 前后端接口约定 (NestJS REST API) |

### 技能 SOP (Skills)

| 技能 | 说明 |
|------|------|
| `skills/page-scaffold/` | Vue3 页面脚手架 |
| `skills/component-dev/` | Vue3 组件开发 |
| `skills/api-integration/` | 全栈 API 集成 |
| `skills/unit-test/` | TDD 单元测试 |
| `skills/deploy-verify/` | Docker 部署验证 |

### Quality Gates 工具

| 工具 | 功能 |
|------|------|
| `tools/check-vue-lint.js` | ESLint + Vue3 规范检查 |
| `tools/check-component-size.js` | 组件代码行数检查 (≤300行) |
| `tools/check-api-errors.js` | API 错误处理检查 (axios + NestJS) |
| `tools/check-phase.js` | 阶段执行检查 |
| `tools/loader.js` | 上下文加载器 (L1/L2/L3) |
| `tools/test-all.js` | 综合测试运行器 |
| `hooks/pre-commit` | Git Hook - 提交前自动检查 |

### 业务知识 (Wiki)

| 路径 | 说明 |
|------|------|
| `wiki/business-logic/auth/` | 用户认证 (JWT) |
| `wiki/business-logic/products/` | 产品推荐列表 |
| `wiki/business-logic/cart/` | 购物车管理 |
| `wiki/business-logic/orders/` | 订单流转 |
| `wiki/business-logic/profile/` | 个人信息管理 |

---

## 快速上手命令

### 1. 加载上下文

```bash
# L1: 加载基础上下文 (Index Map + Rules + Progress)
node .harness/tools/loader.js --layer L1

# ALL: 加载全部 + 当前阶段技能
node .harness/tools/loader.js --layer ALL

# 查看进度
node .harness/tools/loader.js --progress
```

### 2. 运行 Quality Gates

```bash
# 一键运行所有检查
node .harness/tools/test-all.js

# 单独运行某项
node .harness/tools/check-vue-lint.js
node .harness/tools/check-component-size.js
node .harness/tools/check-api-errors.js
```

### 3. Git 提交

```bash
# Pre-commit hook 会自动运行检查
git add -A && git commit -m "feat: xxx"
```

---

## 技术约束

### Quality Gates 硬性指标

| 指标 | 限制 | 检查工具 |
|------|------|----------|
| Vue SFC 行数 | ≤ 300 行 | `check-component-size.js` |
| TypeScript | strict 模式，零错误 | `tsc --noEmit` |
| ESLint | 零警告零错误 | ESLint |
| API 错误处理 | axios .catch() / NestJS filter | `check-api-errors.js` |
| 测试覆盖率 | ≥ 80% | Vitest / Jest |
| 控制台日志 | 禁止 console.log | ESLint no-console |

### 禁止事项

1. ❌ 跳过 Quality Gates 检查提交
2. ❌ 跳过阶段进入下一阶段
3. ❌ 未经用户确认发布
4. ❌ 硬编码 URL/密钥/配置
5. ❌ 提交前未删除调试代码
6. ❌ TypeScript 中使用 any

---

## 更新日志

| 时间 | 更新内容 |
|------|----------|
| 2026-05-07 | 项目初始化，完成微信小程序 Harness 结构搭建 |
| 2026-05-07 | 完成登录页 Dry Run，10 阶段全部通过 |
| 2026-05-26 | **阶段 0 完成**: 前端骨架 (25文件)、后端骨架 (20文件)、Docker 配置 |
| 2026-05-26 | 架构转型: Mini Program → Full-Stack E-commerce |
| 2026-05-26 | 重写所有 .harness 文件适配 Vue3+NestJS+Docker |
