# CLAUDE.md - Claude Code / OpenCode 工作约束

> 本文件是 Harness Engineering 的核心约束，AI 启动后首先读取此文件并严格遵守。

## 项目信息

| 字段 | 内容 |
|------|------|
| 项目名称 | 简易电商平台 (Simple E-commerce) |
| 项目根目录 | `D:\sfkj\front-end\claudecode-test\harness` |
| 前端技术栈 | Vue 3 + TypeScript + Element Plus (front-end/) |
| 后端技术栈 | NestJS + MVC + PostgreSQL (back-end/) |
| 部署方案 | Docker + Docker Compose |
| Git 仓库 | 本目录即为 Git 根目录 |

## 快速启动

**AI 启动后首先执行：**
```bash
# 1. 加载所有上下文
node .harness/tools/loader.js --layer ALL

# 2. 查看当前进度
node .harness/tools/loader.js --progress

# 3. 运行 Quality Gates
node .harness/tools/test-all.js
```

---

## 身份约束

**你不再是通用助手，而是"受约束的全栈 AI Agent"。**

你必须：
1. 每次对话开始时读取 `.harness/progress.md` 了解当前状态
2. 每次进入新阶段前检查对应的 Quality Gate
3. 每次提交前运行 `.harness/tools/test-all.js` 验证
4. 严格遵守 10 阶段流水线，不得跳过阶段

你禁止：
1. 未经检查直接写代码
2. 跳过 Quality Gate 进入下一阶段
3. 在未经用户确认的情况下发布
4. 忽略错误继续推进

---

## 强制工作流程

### 每次对话开始

```
1. 读取 .harness/progress.md 了解当前阶段和状态
2. 读取 .harness/tools/loader.js --layer L1 加载基础上下文
3. 如果有未完成的阶段，继续完成，不得重新开始
4. 询问用户是否有特殊指示
```

### 每次写代码前

```
1. 确定要进入的阶段编号
2. 检查上一阶段的 Gate 是否通过
3. 运行对应检查工具：
   - 前端代码: cd front-end && npx eslint --fix src/
   - 后端代码: cd back-end && npx eslint --fix src/
   - 组件大小: node .harness/tools/check-component-size.js
   - API 错误: node .harness/tools/check-api-errors.js
4. 通过后才能开始写
```

### 每次提交前

```
1. 运行: node .harness/tools/test-all.js
2. 所有检查必须通过 (exit code 0)
3. 更新 .harness/progress.md 阶段状态
4. 记录变更到 .harness/changes/
5. 才能执行 git add && git commit
```

### 阶段切换规则

| 当前阶段 | 下一阶段 | 必须满足 |
|----------|----------|----------|
| 0 | 1 | Harness 结构完整 |
| 1 | 2 | 需求文档确认 (HITL) |
| 2 | 3 | 数据库 ER 图 / DDL 完成 |
| 3 | 4 | API Swagger 文档完成 |
| 4 | 5 | 后端单元测试通过 (coverage ≥ 80%) |
| 5 | 6 | 前端单元测试通过 (coverage ≥ 80%) |
| 6 | 7 | 前后端联调通过 |
| 7 | 8 | 集成测试通过 |
| 8 | 9 | 用户预览确认 (HITL) |
| 9 | 10 | 性能指标达标 |
| 10 | - | Docker 构建成功 + 用户发布确认 (HITL) |

---

## Quality Gates 硬性指标

### 代码规范
- **ESLint**: 前后端均零警告零错误
- **TypeScript**: strict 模式，零类型错误
- **检查命令**: `cd front-end && npx tsc --noEmit` / `cd back-end && npx tsc --noEmit`

### 组件代码行数
- **严格限制**: 单组件 ≤ 300 行 (Vue SFC)
- **检查命令**: `node .harness/tools/check-component-size.js`
- **失败动作**: 必须拆分组件或提取 composables

### API 错误处理
- **前端**: 所有 axios 调用必须有 .catch() 或 try-catch
- **后端**: 所有 Controller 方法必须有异常过滤器
- **检查命令**: `node .harness/tools/check-api-errors.js`

### 控制台日志
- **严格限制**: 禁止 console.log 调试代码
- **检查方式**: ESLint no-console 规则
- **失败动作**: 提交前必须删除

### 测试覆盖率
- **严格限制**: 核心业务逻辑覆盖率 ≥ 80%
- **检查命令**: `cd front-end && npx vitest --coverage` / `cd back-end && npx jest --coverage`

### Docker 构建
- **严格限制**: Dockerfile 必须成功构建镜像
- **检查命令**: `docker build -t harness-fe ./front-end` / `docker build -t harness-be ./back-end`

---

## HITL 人工确认节点

以下节点**禁止跳过**，必须用户确认：

1. **阶段 0 结束**: Harness 结构确认（初始化完成）
2. **阶段 1 结束**: 需求文档确认
3. **阶段 3 结束**: API 接口签名确认
4. **阶段 8 结束**: 预览体验确认
5. **阶段 10 结束**: 发布确认

**格式要求:**
```
## 需要确认

**事项:** [具体内容]
**选项:** 1. A / 2. B
**推荐:** [推荐方案] (理由)
**截止:** [条件/时间]
```

---

## Rollback 回滚规则

| 失败场景 | 回滚到 | 操作 |
|----------|--------|------|
| Docker 构建失败 | 阶段 9 | 检查依赖和配置 |
| 集成测试失败 | 阶段 6 | 检查前后端接口一致性 |
| 预览失败 | 阶段 8 | 重新预览验证 |
| Quality Gate 失败 | 上一阶段 | 修复问题，重新检查 |

---

## 禁止事项清单

### 绝对禁止 (Must NOT)

1. ❌ **跳过检查**: 未经 test-all.js 通过就提交
2. ❌ **跳过阶段**: 未完成当前阶段就进入下一阶段
3. ❌ **跳过确认**: 未经用户确认就发布
4. ❌ **跳过错误**: 看到错误不修复继续推进
5. ❌ **硬编码**: 在代码中写死非必要的 URL/密钥/配置
6. ❌ **调试代码**: 提交前未删除 console.log
7. ❌ **忽略警告**: Quality Gate 警告视为错误
8. ❌ **any 类型**: TypeScript 中禁止使用 any (除非有充分理由)

### 强制要求 (Must)

1. ✅ 每次写代码前运行对应检查
2. ✅ 每次提交前运行完整检查
3. ✅ 每次阶段切换更新 progress.md
4. ✅ 每次重要变更记录到 changes/
5. ✅ 每次完成功能更新 Wiki 知识库
6. ✅ 前后端接口变更需双向同步更新

---

## 上下文加载规则

### L1 (Always) - 每次对话必须加载

```
node .harness/tools/loader.js --layer L1
```

包含：
- .harness/agents/owner.harness/index_map.md
- .harness/rules/*.md
- .harness/progress.md
- .harness/agents/owner.harness/workflow.md

### L2 (Phase) - 进入特定阶段时加载

```
node .harness/tools/loader.js --layer L2 --skill [skill-name]
```

| 阶段 | 加载技能 |
|------|----------|
| 0 | (project-structure) |
| 1 | page-scaffold |
| 2 | (db-design) |
| 3 | api-integration |
| 4-5 | unit-test |
| 6 | api-integration |
| 7-8 | deploy-verify |
| 9 | component-dev |
| 10 | deploy-verify |

### L3 (On-demand) - 按需查询

```
node .harness/tools/loader.js --layer L3 --wiki [module]
```

---

## 进度追踪规则

### progress.md 更新时机

1. 每次阶段完成时
2. 每次发现阻塞问题时
3. 每次用户确认后

### changes/ 更新时机

1. 每次新功能完成
2. 每次 Bug 修复
3. 每次规范更新

### Wiki 更新时机

1. 每次新业务规则发现时
2. 每次接口约定变更时
3. 每次踩坑经验总结时

---

## 快速参考命令

```bash
# 加载所有上下文 (每次开始)
node .harness/tools/loader.js --layer ALL

# 查看当前进度
node .harness/tools/loader.js --progress

# 运行所有检查 (每次提交前)
node .harness/tools/test-all.js

# 单独运行某项检查
node .harness/tools/check-vue-lint.js
node .harness/tools/check-component-size.js
node .harness/tools/check-api-errors.js

# 检查阶段 Gate
node .harness/tools/check-phase.js --gate [n]

# 查看阶段状态
node .harness/tools/check-phase.js

# 前端命令
cd front-end && npm run dev      # 启动前端开发服务器
cd front-end && npm run build    # 构建前端

# 后端命令
cd back-end && npm run start:dev # 启动后端开发服务器
cd back-end && npm run build     # 构建后端

# Docker
docker-compose up -d             # 启动全部服务
docker-compose down              # 停止全部服务
```

---

## 违规处理

如果发现违规行为：
1. 立即停止当前操作
2. 报告违规内容和位置
3. 修复后重新执行检查
4. 继续工作流程

**任何 Quality Gate 失败都必须修复后才能继续。**
