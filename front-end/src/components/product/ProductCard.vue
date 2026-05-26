<script setup lang="ts">
import type { Product } from '@/types/models';

defineProps<{
  product: Product;
}>();

const emit = defineEmits<{
  select: [product: Product];
  addCart: [product: Product];
}>();
</script>

<template>
  <el-card class="product-card" shadow="hover" @click="emit('select', product)">
    <img :src="product.cover" :alt="product.name" class="product-cover" />
    <div class="product-info">
      <h3 class="product-name">{{ product.name }}</h3>
      <div class="product-bottom">
        <span class="product-price">¥{{ (product.price / 100).toFixed(2) }}</span>
        <el-button
          type="primary"
          size="small"
          :disabled="product.stock === 0"
          @click.stop="emit('addCart', product)"
        >
          加入购物车
        </el-button>
      </div>
    </div>
  </el-card>
</template>

<style lang="scss" scoped>
.product-card {
  cursor: pointer;
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-4px);
  }
}

.product-cover {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: 4px;
}

.product-info {
  padding-top: 8px;
}

.product-name {
  font-size: 14px;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.product-price {
  font-size: 18px;
  font-weight: bold;
  color: var(--el-color-danger);
}
</style>
