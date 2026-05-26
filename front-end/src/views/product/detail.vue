<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getProductDetail } from '@/api/product';
import { useCartStore } from '@/stores/cart';
import type { Product } from '@/types/models';

const route = useRoute();
const router = useRouter();
const cartStore = useCartStore();

const product = ref<Product | null>(null);
const loading = ref(false);
const quantity = ref(1);

async function fetchProduct() {
  const id = Number(route.params.id);
  if (!id) return;

  loading.value = true;
  try {
    const res = await getProductDetail(id);
    product.value = res.data.data;
  } catch {
    ElMessage.error('获取产品详情失败');
  } finally {
    loading.value = false;
  }
}

async function handleAddToCart() {
  if (!product.value) return;
  try {
    await cartStore.add(product.value.id, quantity.value);
    ElMessage.success('已加入购物车');
  } catch {
    router.push('/login');
  }
}

onMounted(() => fetchProduct());
</script>

<template>
  <div v-loading="loading" class="page-product-detail">
    <el-card v-if="product">
      <div class="detail-layout">
        <img :src="product.cover" :alt="product.name" class="detail-cover" />
        <div class="detail-info">
          <h2>{{ product.name }}</h2>
          <p class="detail-price">¥{{ (product.price / 100).toFixed(2) }}</p>
          <p class="detail-category">分类: {{ product.categoryName }}</p>
          <p class="detail-stock" :class="{ 'no-stock': product.stock === 0 }">
            库存: {{ product.stock > 0 ? `${product.stock} 件` : '已售罄' }}
          </p>
          <p class="detail-desc">{{ product.description }}</p>
          <div class="detail-actions">
            <el-input-number
              v-model="quantity"
              :min="1"
              :max="product.stock"
              :disabled="product.stock === 0"
            />
            <el-button
              type="primary"
              size="large"
              :disabled="product.stock === 0"
              @click="handleAddToCart"
            >
              加入购物车
            </el-button>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
.page-product-detail {
  padding: 16px 0;
}

.detail-layout {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 32px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.detail-cover {
  width: 100%;
  border-radius: 8px;
}

.detail-info {
  h2 {
    font-size: 24px;
    margin-bottom: 12px;
  }
}

.detail-price {
  font-size: 28px;
  color: var(--el-color-danger);
  font-weight: bold;
  margin-bottom: 12px;
}

.detail-category,
.detail-stock {
  color: var(--el-text-color-secondary);
  margin-bottom: 8px;
}

.no-stock {
  color: var(--el-color-danger);
}

.detail-desc {
  margin: 16px 0;
  line-height: 1.6;
  color: var(--el-text-color-regular);
}

.detail-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}
</style>
