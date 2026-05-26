# Workflow - 10阶段全栈开发流水线

## 概览

```
┌─────────────────────────────────────────────────────────────────┐
│                 10 阶段全栈开发流水线                              │
├─────────────────────────────────────────────────────────────────┤
│  0. 项目初始化 → 1. 需求设计 → 2. 数据库设计 → 3. API 设计        │
│        │              │              │              │            │
│        ▼              ▼              ▼              ▼            │
│     [Gate 0]       [Gate 1]       [Gate 2]       [Gate 3]       │
│  Harness结构完成  需求文档确认    ER图/DDL完成   Swagger文档完成  │
│   (HITL确认)      (HITL确认)                                    │
│        │              │              │              │            │
│  4. 后端TDD → 5. 前端TDD → 6. 前后端联调 → 7. 集成测试          │
│        │              │              │              │            │
│        ▼              ▼              ▼              ▼            │
│     [Gate 4]       [Gate 5]       [Gate 6]       [Gate 7]       │
│  后端测试通过     前端测试通过    联调验证通过    集成测试通过    │
│  (coverage≥80%)   (coverage≥80%)                                │
│        │              │              │              │            │
│  8. 预览验证 → 9. 性能优化 → 10. Docker部署上线                  │
│        │              │              │                           │
│        ▼              ▼              ▼                           │
│     [Gate 8]       [Gate 9]       [Gate 10]                     │
│  用户体验确认    性能指标达标    Docker构建成功                   │
│   (HITL确认)                     (HITL发布确认)                  │
└─────────────────────────────────────────────────────────────────┘
```

## 各阶段详细说明

### 阶段 0: 项目初始化 (Entry Criteria: 项目已创建)

**目标：** 完成 Harness 体系搭建和项目骨架

**产出：**
- Harness 体系文件 (agents, rules, skills, tools, wiki)
- front-end/ 目录 (Vue3 + TS + Element Plus 项目)
- back-end/ 目录 (NestJS + Prisma 项目)
- Docker 配置文件
- CLAUDE.md 工作约束

**Gate 0 检查项：**
- [ ] Harness 结构完整
- [ ] CLAUDE.md 配置正确
- [ ] .gitignore 配置完整
- [ ] tools/ 脚本可运行

**Human-in-the-Loop：** 需要用户确认 Harness 结构

---

### 阶段 1: 需求设计

**目标：** 明确电商平台功能需求

**产出：**
- 功能需求文档 (PRD)
- 页面清单和路由设计
- 核心用户流程
- 前后端功能边界划分

**Gate 1 检查项：**
- [ ] 需求文档已创建
- [ ] 页面路由设计完成
- [ ] 前后端接口清单已确定
- [ ] 模块优先级已排序

**Human-in-the-Loop：** 需要用户确认需求文档

---

### 阶段 2: 数据库设计

**目标：** 完成数据库模型设计

**规则参考：** rules/api-contract.md (数据格式部分)

**产出：**
- ER 图
- Prisma Schema (User, Product, Cart, Order, OrderItem)
- 数据库迁移脚本

**Gate 2 检查项：**
- [ ] ER 图完整
- [ ] Prisma Schema 定义完成
- [ ] 所有实体关系明确
- [ ] 索引设计合理

---

### 阶段 3: API 设计

**目标：** 完成前后端接口契约定义

**规则参考：** rules/api-contract.md

**产出：**
- Swagger/OpenAPI 文档
- DTO 定义 (class-validator)
- 统一响应格式规范
- 错误码定义

**Gate 3 检查项：**
- [ ] Swagger 文档完整
- [ ] 所有 DTO 有验证规则
- [ ] 错误码定义完整
- [ ] JWT 鉴权方案确认

**Human-in-the-Loop：** 需要用户确认接口签名

---

### 阶段 4: 后端开发 (TDD)

**目标：** 用 TDD 方式完成后端业务逻辑

**规则参考：** rules/ts-style.md, skills/unit-test/

**产出：**
- NestJS 模块 (Auth, Product, Cart, Order)
- 单元测试 (Jest, coverage ≥ 80%)
- Service 层业务逻辑
- Prisma Repository 数据访问

**TDD 流程 (Red-Green-Refactor)：**
```
1. RED:   先写失败的测试
2. GREEN: 写最少代码让测试通过
3. REFACTOR: 重构代码
```

**Gate 4 检查项：**
- [ ] 所有 API 端点实现
- [ ] 单元测试全部通过
- [ ] 测试覆盖率 ≥ 80%
- [ ] TypeScript strict 零错误
- [ ] ESLint 零警告

---

### 阶段 5: 前端开发 (TDD)

**目标：** 用 TDD 方式完成前端页面

**规则参考：** rules/vue-style.md, rules/css-style.md, skills/component-dev/

**产出：**
- Vue3 页面 (Home, ProductDetail, Cart, Orders, Profile)
- 组件单元测试 (Vitest, coverage ≥ 80%)
- Pinia 状态管理
- Axios API 封装

**Gate 5 检查项：**
- [ ] 所有页面实现
- [ ] 组件测试全部通过
- [ ] 测试覆盖率 ≥ 80%
- [ ] 组件行数 ≤ 300 行
- [ ] TypeScript strict 零错误

---

### 阶段 6: 前后端联调

**目标：** 验证前后端接口一致性

**规则参考：** skills/api-integration/

**产出：**
- 联调验证报告
- 接口不一致问题修复
- API 代理配置验证

**Gate 6 检查项：**
- [ ] 所有接口请求/响应格式一致
- [ ] 错误处理双向正确
- [ ] CORS 配置正确
- [ ] JWT Token 传递正确

---

### 阶段 7: 集成测试

**目标：** 端到端验证系统功能

**规则参考：** skills/unit-test/

**产出：**
- E2E 测试用例 (Playwright / SuperTest)
- 集成测试报告
- 问题修复

**Gate 7 检查项：**
- [ ] 核心流程 E2E 通过
- [ ] 后端集成测试通过
- [ ] API 契约测试通过
- [ ] 边界条件覆盖

---

### 阶段 8: 预览验证

**目标：** 人工验证功能完整性

**产出：**
- 功能验证报告
- 问题清单
- UI/UX 改进建议

**Gate 8 检查项：**
- [ ] 产品列表/搜索功能正常
- [ ] 购物车增删改正常
- [ ] 订单创建/查看正常
- [ ] 登录/注册流程正常
- [ ] 响应式布局正常

**Human-in-the-Loop：** 需要用户预览确认

---

### 阶段 9: 性能优化

**目标：** 优化前后端性能

**产出：**
- Lighthouse 报告 (≥ 90)
- 后端接口响应时间优化
- 前端打包优化 (代码分割/懒加载)
- 数据库查询优化

**Gate 9 检查项：**
- [ ] Lighthouse 评分 ≥ 90
- [ ] API 响应时间 < 200ms (P95)
- [ ] 首屏加载 < 2s
- [ ] Docker 镜像大小合理

---

### 阶段 10: Docker 部署上线

**目标：** 容器化部署上线

**规则参考：** skills/deploy-verify/

**产出：**
- 生产级 Dockerfile
- docker-compose.yml
- CI/CD 配置
- 健康检查端点

**Gate 10 检查项：**
- [ ] Docker 构建成功
- [ ] docker-compose up 所有服务启动正常
- [ ] 健康检查通过
- [ ] CI/CD 流水线配置完成
- [ ] 用户发布确认

**Human-in-the-Loop：** 需要用户最终发布确认

---

## 回滚路径 (Rollback Routes)

```
Docker 构建失败 → 回到阶段 9 (性能优化 - 检查依赖和配置)
集成测试失败   → 回到阶段 6 (前后端联调)
预览验证失败   → 回到阶段 8 (预览验证)
后端测试失败   → 回到阶段 4 (后端 TDD)
前端测试失败   → 回到阶段 5 (前端 TDD)
严重阻塞       → 升级给用户
```

---

## 进度追踪

使用 `.harness/progress.md` 追踪当前进度状态。
