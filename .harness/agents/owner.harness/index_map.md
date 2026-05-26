# Index & Map - 知识入口

本文档是 Harness 体系的入口地图，帮助快速定位所需知识。

## 快速导航

### 规范规则 (rules/)
| 文件 | 用途 | 触发时机 |
|------|------|----------|
| project-structure.md | 项目目录结构规范 (front-end/ + back-end/) | 任何新建文件前 |
| vue-style.md | Vue 3 SFC 模板/逻辑写法规范 | 写 Vue 组件时 |
| css-style.md | CSS/SCSS 样式规范 | 写样式时 |
| ts-style.md | TypeScript 写法规范 | 写 TS 代码时 |
| api-contract.md | 前后端接口约定 (NestJS REST API) | 对接 API 时 |

### 技能 SOP (skills/)
| 技能 | 用途 | 适用场景 |
|------|------|----------|
| page-scaffold | Vue3 页面脚手架生成 | 需要新建页面时 |
| component-dev | Vue3 组件开发规范 | 需要开发/拆分组件时 |
| api-integration | 全栈 API 集成流程 | 需要对接前后端接口时 |
| unit-test | TDD 单元测试规范 | 需要编写测试时 |
| deploy-verify | Docker 部署验证 | 准备上线时 |

### 业务知识 (wiki/)
| 目录 | 内容 |
|------|------|
| business-logic/auth/ | 用户认证 (JWT 登录/注册) |
| business-logic/products/ | 产品推荐列表 |
| business-logic/cart/ | 购物车管理 |
| business-logic/orders/ | 订单流转 |
| business-logic/profile/ | 个人信息管理 |

### 变更记录 (changes/)
| 用途 | 说明 |
|------|------|
| 变更历史 | 记录每次重要变更，用于追溯 |

## L1/L2/L3 加载策略

| 层级 | 内容 | 加载时机 |
|------|------|----------|
| L1 (Always) | 本 Index & Map + rules/* + progress + workflow | 每次会话开始 |
| L2 (Phase) | skills/ 对应技能 SOP | 进入特定阶段时 |
| L3 (On-demand) | wiki/ 业务知识 | 按需查询 |

## 常用流程起点

1. **新建页面** → skills/page-scaffold/ → rules/project-structure.md + vue-style.md
2. **开发组件** → skills/component-dev/ → rules/vue-style.md + css-style.md
3. **对接 API** → skills/api-integration/ → rules/api-contract.md + ts-style.md
4. **编写测试** → skills/unit-test/ → TDD Red-Green-Refactor
5. **准备部署** → skills/deploy-verify/ → Docker + CI/CD

## 前后端协作流程

```
需求确认 → 数据库设计 → API 接口设计
                ↓
    ┌───────────┴───────────┐
    ↓                       ↓
后端 TDD 开发          前端 TDD 开发
(NestJS + Jest)        (Vue3 + Vitest)
    ↓                       ↓
    └───────────┬───────────┘
                ↓
        前后端联调验证
                ↓
        集成测试 + E2E
                ↓
        Docker 部署上线
```
