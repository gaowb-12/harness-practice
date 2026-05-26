<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useCartStore } from '@/stores/cart';

const router = useRouter();
const cartStore = useCartStore();

onMounted(() => cartStore.fetch());

function handleGoCheckout() {
  if (cartStore.checkedItems.length === 0) {
    ElMessage.warning('请选择要结算的商品');
    return;
  }
  router.push('/checkout');
}

async function handleClear() {
  try {
    await ElMessageBox.confirm('确定要清空购物车吗？', '提示', { type: 'warning' });
    await cartStore.clear();
    ElMessage.success('购物车已清空');
  } catch {
    // 取消操作
  }
}
</script>

<template>
  <div class="page-cart">
    <h2>购物车</h2>

    <el-empty v-if="cartStore.items.length === 0" description="购物车是空的">
      <el-button type="primary" @click="router.push('/')">去逛逛</el-button>
    </el-empty>

    <template v-else>
      <div class="cart-list">
        <el-card v-for="item in cartStore.items" :key="item.id" class="cart-item">
          <div class="cart-item-inner">
            <el-checkbox
              :model-value="item.checked"
              @change="cartStore.toggleCheck(item.id)"
            />
            <img :src="item.product.cover" :alt="item.product.name" class="cart-item-cover" />
            <div class="cart-item-info">
              <h4>{{ item.product.name }}</h4>
              <span class="cart-item-price">¥{{ (item.product.price / 100).toFixed(2) }}</span>
            </div>
            <el-input-number
              :model-value="item.quantity"
              :min="1"
              size="small"
              @change="(val: number) => cartStore.updateQuantity(item.id, val)"
            />
            <span class="cart-item-subtotal">
              ¥{{ (item.product.price * item.quantity / 100).toFixed(2) }}
            </span>
            <el-button
              type="danger"
              size="small"
              text
              @click="cartStore.remove(item.id)"
            >
              删除
            </el-button>
          </div>
        </el-card>
      </div>

      <div class="cart-footer">
        <div class="cart-footer-left">
          <el-checkbox
            :model-value="cartStore.checkedItems.length === cartStore.items.length"
            @change="cartStore.toggleCheckAll"
          >
            全选
          </el-checkbox>
          <el-button text type="danger" @click="handleClear">清空购物车</el-button>
        </div>
        <div class="cart-footer-right">
          <span class="cart-total">
            合计: <strong>¥{{ (cartStore.totalPrice / 100).toFixed(2) }}</strong>
          </span>
          <el-button type="primary" size="large" @click="handleGoCheckout">
            去结算 ({{ cartStore.checkedItems.length }})
          </el-button>
        </div>
      </div>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.page-cart {
  padding: 16px 0;

  h2 {
    margin-bottom: 16px;
  }
}

.cart-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 80px;
}

.cart-item-inner {
  display: flex;
  align-items: center;
  gap: 12px;
}

.cart-item-cover {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
}

.cart-item-info {
  flex: 1;

  h4 {
    margin-bottom: 4px;
  }
}

.cart-item-price {
  color: var(--el-color-danger);
  font-weight: bold;
}

.cart-item-subtotal {
  font-weight: bold;
  min-width: 80px;
  text-align: right;
}

.cart-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  border-top: 1px solid var(--el-border-color-light);
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1200px;
  margin: 0 auto;
}

.cart-footer-left,
.cart-footer-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.cart-total {
  font-size: 16px;

  strong {
    color: var(--el-color-danger);
    font-size: 20px;
  }
}
</style>
