# Tools & Hooks - 工具与钩子说明

## 概述

本目录包含 Harness Engineering 的机械执行工具，确保所有规范被强制执行。

---

## 强制机制

### 1. Pre-commit Hook (推荐安装)

**功能:** 每次 `git commit` 前自动运行 Quality Gates 检查

**安装:**
```bash
node .harness/hooks/install.js
```

**效果:**
- 未经检查的代码无法提交
- 违反规范的代码会被拒绝
- 确保代码库始终符合规范

---

## 检查工具

### test-all.js - 综合测试运行器

**功能:** 一键运行所有 Quality Gates 检查

```bash
node .harness/tools/test-all.js
```

**包含:**
1. 项目结构 / 阶段状态检查
2. 组件代码行数检查 (≤300行)
3. API 错误处理检查
4. ESLint 检查 (前端 + 后端)

---

### check-phase.js - 阶段执行检查

```bash
# 查看所有阶段状态
node .harness/tools/check-phase.js

# 检查指定阶段的 Gate 条件
node .harness/tools/check-phase.js --gate 4

# 验证是否可以进入下一阶段
node .harness/tools/check-phase.js --current 3 --target 4
```

---

### check-vue-lint.js - Vue/TS 代码规范检查

```bash
# 检查所有前端源文件
node .harness/tools/check-vue-lint.js

# 检查指定文件
node .harness/tools/check-vue-lint.js front-end/src/views/home/index.vue
```

**规则:**
- 禁止 console.log 调试代码
- 禁止 TypeScript any 类型 (除非标注原因)

---

### check-component-size.js - 组件大小检查

```bash
# 检查所有 Vue 组件
node .harness/tools/check-component-size.js

# 检查指定目录
node .harness/tools/check-component-size.js front-end/src/components
```

**规则:** 单组件总行数不得超过 300 行 (Vue SFC)

---

### check-api-errors.js - API 错误处理检查

```bash
# 检查所有 TS 文件
node .harness/tools/check-api-errors.js

# 检查指定目录
node .harness/tools/check-api-errors.js front-end/src/api back-end/src/modules
```

**规则:**
- 前端: 所有 axios 调用必须有 .catch() 或 try-catch
- 后端: Controller 需有异常过滤器

---

### loader.js - 上下文加载器

```bash
# L1: 加载基础上下文 (Index Map + Rules + Progress)
node .harness/tools/loader.js --layer L1

# L2: 加载指定技能 SOP
node .harness/tools/loader.js --layer L2 --skill page-scaffold

# L3: 加载业务知识
node .harness/tools/loader.js --layer L3 --wiki auth

# ALL: 加载全部 + 当前阶段技能
node .harness/tools/loader.js --layer ALL

# 仅查看进度
node .harness/tools/loader.js --progress
```

---

## 会话初始化

### session-init.sh - 自动初始化脚本

**功能:** Claude Code 会话开始时自动加载上下文

**使用:**
```bash
bash .harness/tools/session-init.sh
```

**自动执行:**
1. 加载 L1 上下文
2. 运行 Quality Gates 检查
3. 显示当前阶段状态

---

## 钩子安装

### install.js - Hook 安装脚本

**功能:** 将 pre-commit hook 复制到 .git/hooks/

```bash
node .harness/hooks/install.js
```

---

## 执行流程

### 1. 每次 Claude Code 开始

```bash
node .harness/tools/loader.js --layer ALL
```

### 2. 每次写代码前

```bash
# 前端代码
node .harness/tools/check-vue-lint.js
node .harness/tools/check-component-size.js

# API 代码
node .harness/tools/check-api-errors.js
```

### 3. 每次提交前

```bash
# 必须全部通过
node .harness/tools/test-all.js

# 通过后提交
git add -A && git commit -m "..."
```

### 4. Pre-commit Hook (安装后)

```bash
# 自动执行，无需手动
git commit -m "..."
# → 自动运行检查
# → 通过后提交，失败则阻止
```

---

## 故障排除

### 检查失败

1. 查看错误信息了解哪个检查失败
2. 修复问题
3. 重新运行 `node .harness/tools/test-all.js`
4. 通过后重新提交

### 工具报错

确保在项目根目录运行工具。部分检查需要项目已初始化:

```bash
# 前端项目需安装依赖
cd front-end && npm install

# 后端项目需安装依赖
cd back-end && npm install
```
