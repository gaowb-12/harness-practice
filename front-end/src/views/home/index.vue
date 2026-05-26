<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getProductList, getCategories } from '@/api/product';
import { useCartStore } from '@/stores/cart';
import type { Product } from '@/types/models';
import ProductCard from '@/components/product/ProductCard.vue';

const router = useRouter();
const cartStore = useCartStore();

const products = ref<Product[]>([]);
const categories = ref<{ id: number; name: string }[]>([]);
const loading = ref(false);
const keyword = ref('');
const activeCategory = ref<number | undefined>();
const page = ref(1);
const total = ref(0);

async function fetchProducts() {
  loading.value = true;
  try {
    const res = await getProductList({
      page: page.value,
      pageSize: 12,
      keyword: keyword.value || undefined,
      categoryId: activeCategory.value,
    });
    products.value = res.data.data.list;
    total.value = res.data.data.total;
  } catch {
    ElMessage.error('获取产品列表失败');
  } finally {
    loading.value = false;
  }
}

async function fetchCategories() {
  try {
    const res = await getCategories();
    categories.value = res.data.data;
  } catch {
    // 分类加载失败不阻断
  }
}

function handleSearch() {
  page.value = 1;
  fetchProducts();
}

function handleCategoryChange(categoryId?: number) {
  activeCategory.value = categoryId;
  page.value = 1;
  fetchProducts();
}

async function handleAddToCart(product: Product) {
  try {
    await cartStore.add(product.id);
    ElMessage.success('已加入购物车');
  } catch {
    router.push('/login');
  }
}

onMounted(() => {
  fetchProducts();
  fetchCategories();
});
</script>

<template>
  <div class="page-home">
    <!-- 搜索栏 -->
    <div class="search-bar">
      <el-input
        v-model="keyword"
        placeholder="搜索商品..."
        clearable
        @keyup.enter="handleSearch"
        @clear="handleSearch"
      >
        <template #append>
          <el-button @click="handleSearch">搜索</el-button>
        </template>
      </el-input>
    </div>

    <!-- 分类标签 -->
    <div class="category-tabs">
      <el-tag
        :type="!activeCategory ? 'primary' : 'info'"
        class="category-tag"
        @click="handleCategoryChange(undefined)"
      >
        全部
      </el-tag>
      <el-tag
        v-for="cat in categories"
        :key="cat.id"
        :type="activeCategory === cat.id ? 'primary' : 'info'"
        class="category-tag"
        @click="handleCategoryChange(cat.id)"
      >
        {{ cat.name }}
      </el-tag>
    </div>

    <!-- 产品列表 -->
    <div v-loading="loading" class="product-grid">
      <ProductCard
        v-for="product in products"
        :key="product.id"
        :product="product"
        @select="router.push(`/product/${product.id}`)"
        @add-cart="handleAddToCart"
      />
    </div>

    <!-- 空状态 -->
    <el-empty v-if="!loading && products.length === 0" description="暂无商品" />

    <!-- 分页 -->
    <div v-if="total > 12" class="pagination">
      <el-pagination
        v-model:current-page="page"
        :total="total"
        :page-size="12"
        layout="prev, pager, next"
        @current-change="fetchProducts"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.page-home {
  padding: 16px 0;
}

.search-bar {
  max-width: 500px;
  margin: 0 auto 16px;
}

.category-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;

  .category-tag {
    cursor: pointer;
  }
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.pagination {
  display: flex;
  justify-content: center;
}
</style>
