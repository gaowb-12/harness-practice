# Page Scaffold Skill - Vue3 页面脚手架技能

## 目标

快速、标准地生成 Vue 3 页面脚手架，确保符合 Harness 规范。

## 触发场景

- 新建页面时
- 团队成员不熟悉项目结构时

## SOP 流程

### 阶段 1: 确认页面信息

| 信息 | 来源 | 说明 |
|------|------|------|
| 页面名称 | 需求文档 | 使用 kebab-case 目录名 |
| 页面路由 | 路由设计 | /cart, /orders, /profile |
| API 依赖 | API 设计 | 需要哪些后端接口 |
| 所需组件 | 组件清单 | 已有的可复用组件 |

### 阶段 2: 创建页面文件

**目录结构:**
```
front-end/src/views/{page-name}/
├── index.vue           # 页面主文件
```

**模板:**
```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';

// State
const loading = ref(false);

// Methods
async function initPage() {
  loading.value = true;
  try {
    // 初始化数据
  } catch (err) {
    ElMessage.error('加载失败');
  } finally {
    loading.value = false;
  }
}

// Lifecycle
onMounted(() => {
  initPage();
});
</script>

<template>
  <div class="page-{page-name}">
    <el-card v-loading="loading">
      <!-- 页面内容 -->
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
.page-{page-name} {
  padding: 16px;
  min-height: calc(100vh - 60px);
}
</style>
```

### 阶段 3: 注册路由

在 `front-end/src/router/index.ts` 中注册:

```typescript
{
  path: '/{page-name}',
  name: 'PageName',
  component: () => import('@/views/{page-name}/index.vue'),
  meta: { requiresAuth: true },
}
```

### 阶段 4: 规范检查

- [ ] 目录命名符合 kebab-case
- [ ] 使用 `<script setup lang="ts">`
- [ ] 使用 scoped SCSS
- [ ] 页面文件 ≤ 300 行
- [ ] 路由已注册

## 产出清单

- [ ] 页面目录和 index.vue 创建
- [ ] 路由注册完成
- [ ] 规范检查通过

## 电商页面清单

| 路由 | 页面 | 说明 | 鉴权 |
|------|------|------|------|
| / | HomePage | 首页/产品推荐列表 | 否 |
| /product/:id | ProductDetail | 产品详情 | 否 |
| /cart | CartPage | 购物车 | 是 |
| /orders | OrderList | 我的订单 | 是 |
| /orders/:id | OrderDetail | 订单详情 | 是 |
| /profile | ProfilePage | 个人信息 | 是 |
| /login | LoginPage | 登录/注册 | 否 |

## 相关规范

- rules/project-structure.md
- rules/vue-style.md
- rules/css-style.md
- rules/ts-style.md
