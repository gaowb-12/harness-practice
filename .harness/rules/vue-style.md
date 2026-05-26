# Vue Style - Vue 3 SFC 编码规范

## 组件结构

### SFC 标准顺序

```vue
<script setup lang="ts">
// 1. Imports
// 2. Props / Emits
// 3. Composables
// 4. Reactive State
// 5. Computed
// 6. Methods
// 7. Lifecycle
</script>

<template>
  <!-- 模板内容 -->
</template>

<style lang="scss" scoped>
/* 样式 */
</style>
```

### 完整示例

```vue
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { useAuthStore } from '@/stores/auth';
import type { Product } from '@/types/models';

// Props
const props = defineProps<{
  categoryId: number;
}>();

// Emits
const emit = defineEmits<{
  select: [product: Product];
}>();

// Stores
const authStore = useAuthStore();

// State
const products = ref<Product[]>([]);
const loading = ref(false);

// Computed
const filteredProducts = computed(() =>
  products.value.filter(p => p.categoryId === props.categoryId)
);

// Methods
async function fetchProducts() {
  loading.value = true;
  try {
    products.value = await getProductList({ categoryId: props.categoryId });
  } catch (err) {
    ElMessage.error('获取产品列表失败');
  } finally {
    loading.value = false;
  }
}

function handleSelect(product: Product) {
  emit('select', product);
}

// Lifecycle
onMounted(() => {
  fetchProducts();
});
</script>

<template>
  <div class="product-list">
    <el-card v-for="item in filteredProducts" :key="item.id" @click="handleSelect(item)">
      <span>{{ item.name }}</span>
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
.product-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}
</style>
```

## 命名规范

| 类型 | 规范 | 示例 |
|------|------|------|
| 组件文件 | PascalCase | `ProductCard.vue` |
| Props | camelCase | `categoryId`, `isActive` |
| Emits | kebab-case (模板) / camelCase (TS) | `@update:model-value` |
| 事件处理函数 | handleXxx | `handleClick`, `handleSubmit` |
| 组合式函数 | useXxx | `useAuth`, `useCart` |
| Store | useXxxStore | `useAuthStore`, `useCartStore` |
| 常量 | UPPER_SNAKE | `API_BASE_URL` |

## Props 规范

```typescript
// 推荐: TypeScript 泛型定义
defineProps<{
  title: string;
  count?: number;
  items: Product[];
}>();

// 带默认值
withDefaults(defineProps<{
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
}>(), {
  size: 'medium',
  disabled: false,
});
```

## Emits 规范

```typescript
// 推荐: TypeScript 泛型定义
const emit = defineEmits<{
  change: [id: number];
  'update:modelValue': [value: string];
  submit: [data: FormData];
}>();

// 使用
emit('change', itemId);
```

## 模板规范

### 条件渲染

```vue
<!-- v-if 用于不常改变的条件 -->
<div v-if="isLoggedIn">欢迎</div>
<div v-else>请登录</div>

<!-- v-show 用于频繁切换 -->
<div v-show="isVisible">频繁切换</div>
```

### 列表渲染

```vue
<!-- 必须提供 key -->
<div v-for="item in list" :key="item.id">
  {{ item.name }}
</div>
```

### 事件绑定

```vue
<!-- 使用 @ 简写 -->
<el-button @click="handleClick">点击</el-button>
<el-input @input="handleInput" />

<!-- 禁止内联复杂表达式 -->
<!-- ❌ <el-button @click="count++ && fetchData()"> -->
<!-- ✅ <el-button @click="handleComplexAction"> -->
```

### 禁止事项

```vue
<!-- 禁止: 深层嵌套 > 4 层 -->
<div><div><div><div><div>...</div></div></div></div></div>

<!-- 禁止: 复杂的三元表达式 -->
<!-- ❌ {{ a ? (b ? c : d) : (e ? f : g) }} -->
<!-- ✅ 使用 computed -->

<!-- 禁止: v-for 与 v-if 同时使用 -->
<!-- ❌ <div v-for="item in list" v-if="item.active"> -->
<!-- ✅ 使用 computed 过滤 -->
```

## Composable 规范

```typescript
// composables/useProductList.ts
export function useProductList(categoryId: Ref<number>) {
  const products = ref<Product[]>([]);
  const loading = ref(false);

  async function fetch() {
    loading.value = true;
    try {
      products.value = await getProductList({ categoryId: categoryId.value });
    } finally {
      loading.value = false;
    }
  }

  return { products, loading, fetch };
}
```

## 组件大小限制

| 指标 | 限制 | 超限处理 |
|------|------|----------|
| 总行数 | ≤ 300 行 | 拆分组件或提取 composable |
| Props 数量 | ≤ 8 个 | 考虑合并为对象 prop |
| 模板嵌套 | ≤ 4 层 | 提取子组件 |

## 检查清单

- [ ] `<script setup lang="ts">` 使用
- [ ] Props/Emits 有 TypeScript 类型
- [ ] 事件处理以 handle 开头
- [ ] v-for 有 :key
- [ ] 模板嵌套 ≤ 4 层
- [ ] 组件行数 ≤ 300 行
- [ ] scoped 样式
- [ ] 无 console.log
