# Component Dev Skill - Vue3 组件开发技能

## 目标

开发符合规范、可复用、高质量的 Vue 3 组件。

## 触发场景

- 需要封装可复用组件时
- 页面代码超过 300 行时
- 发现多个页面有相似逻辑/UI 时

## SOP 流程

### 阶段 1: 组件设计

**确定组件边界:**

| 问题 | 答案 |
|------|------|
| 组件职责是什么？ | 单一职责 (一个组件只做一件事) |
| 组件最小状态是什么？ | Props 传入 + 内部状态 |
| 组件如何与外部通信？ | Emits (向上) + Props (向下) |
| 是否可提取 composable？ | 逻辑复用先考虑 composable |

**设计 Props 接口:**

```typescript
// 推荐: TypeScript 泛型
defineProps<{
  product: Product;
  showPrice?: boolean;
  size?: 'small' | 'medium' | 'large';
}>();

withDefaults(defineProps<{
  showPrice?: boolean;
  size?: 'small' | 'medium' | 'large';
}>(), {
  showPrice: true,
  size: 'medium',
});
```

**设计 Emits:**

```typescript
const emit = defineEmits<{
  select: [product: Product];
  delete: [id: number];
}>();
```

### 阶段 2: 创建组件骨架

**目录结构:**
```
front-end/src/components/{category}/{ComponentName}/
├── index.vue           # 组件主文件
```

**模板:**
```vue
<script setup lang="ts">
import type { Product } from '@/types/models';

// Props
const props = defineProps<{
  product: Product;
}>();

// Emits
const emit = defineEmits<{
  select: [product: Product];
}>();

// Methods
function handleClick() {
  emit('select', props.product);
}
</script>

<template>
  <div class="comp-product-card" @click="handleClick">
    <img :src="product.cover" :alt="product.name" />
    <h3>{{ product.name }}</h3>
    <span class="price">{{ product.price }}</span>
  </div>
</template>

<style lang="scss" scoped>
.comp-product-card {
  cursor: pointer;
  border-radius: 8px;
  overflow: hidden;
}
</style>
```

### 阶段 3: 组件实现

**实现清单:**
- [ ] Props 类型定义完整
- [ ] Emits 类型定义完整
- [ ] 模板嵌套 ≤ 4 层
- [ ] 样式 scoped
- [ ] 组件行数 ≤ 300 行

### 阶段 4: 在页面中使用

```vue
<script setup lang="ts">
import ProductCard from '@/components/product/ProductCard.vue';
</script>

<template>
  <ProductCard
    :product="item"
    :show-price="true"
    @select="handleSelect"
  />
</template>
```

## 组件拆分标准

| 指标 | 阈值 | 行动 |
|------|------|------|
| 代码行数 | > 300 行 | 必须拆分 |
| Props 数量 | > 8 个 | 考虑合并为对象 prop |
| 模板嵌套 | > 4 层 | 必须提取子组件 |
| 逻辑复用 | 2+ 页面使用 | 提取为 composable |

## Composable 优先原则

在拆分组件之前，先考虑逻辑是否可以提取为 composable:

```typescript
// composables/useProductList.ts
import { ref, type Ref } from 'vue';
import type { Product } from '@/types/models';
import { getProductList } from '@/api/product';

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

## 电商常用组件

| 组件 | 位置 | 说明 |
|------|------|------|
| ProductCard | components/product/ | 产品卡片 (列表展示) |
| CartItem | components/cart/ | 购物车条目 |
| OrderCard | components/order/ | 订单卡片 |
| AppHeader | components/layout/ | 顶部导航 |
| AppFooter | components/layout/ | 底部信息 |

## 产出清单

- [ ] 组件目录和 index.vue 创建
- [ ] Props/Emits 接口设计完成
- [ ] 组件行数 ≤ 300 行
- [ ] 规范检查通过
- [ ] 页面引用正常

## 相关规范

- rules/vue-style.md
- rules/css-style.md
- rules/ts-style.md
