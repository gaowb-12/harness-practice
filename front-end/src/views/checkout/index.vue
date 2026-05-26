<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { useCartStore } from '@/stores/cart';
import { createOrder, payOrder } from '@/api/order';
import { getAddressList } from '@/api/address';
import PaymentDialog from '@/components/checkout/PaymentDialog.vue';
import AddressForm from '@/components/checkout/AddressForm.vue';
import type { Address } from '@/types/models';

const router = useRouter();
const cartStore = useCartStore();

const addresses = ref<Address[]>([]);
const selectedAddressId = ref<number | null>(null);
const submitting = ref(false);
const showPayment = ref(false);
const showAddressDialog = ref(false);
const payingOrderId = ref<number | null>(null);
const paymentRef = ref<InstanceType<typeof PaymentDialog> | null>(null);

const checkedItems = computed(() => cartStore.items.filter(i => i.checked));
const totalAmount = computed(() => checkedItems.value.reduce((s, i) => s + i.product.price * i.quantity, 0));

onMounted(async () => {
  await cartStore.fetch();
  if (checkedItems.value.length === 0) {
    ElMessage.warning('请先在购物车中选择商品');
    router.push('/cart');
    return;
  }
  try {
    const res = await getAddressList();
    addresses.value = res.data.data;
    const def = addresses.value.find(a => a.isDefault);
    if (def) selectedAddressId.value = def.id;
    else if (addresses.value.length > 0) selectedAddressId.value = addresses.value[0].id;
  } catch { /* ignore */ }
});

async function handleSubmitOrder() {
  if (!selectedAddressId.value) {
    ElMessage.warning('请选择收货地址');
    return;
  }
  submitting.value = true;
  try {
    const res = await createOrder({
      addressId: selectedAddressId.value,
      cartItemIds: checkedItems.value.map(i => i.id),
    });
    payingOrderId.value = res.data.data.id;
    showPayment.value = true;
    paymentRef.value?.start();
  } catch {
    ElMessage.error('订单创建失败');
  } finally {
    submitting.value = false;
  }
}

async function handlePaid(orderId: number) {
  try {
    await payOrder(orderId);
    cartStore.items = [];
    router.push(`/orders/${orderId}`);
  } catch {
    ElMessage.error('支付处理失败');
  }
}

function handleAddressCreated(addr: Address) {
  addresses.value.push(addr);
  selectedAddressId.value = addr.id;
}
</script>

<template>
  <div class="page-checkout">
    <h2>确认订单</h2>

    <!-- 收货地址 -->
    <div class="section">
      <div class="section-header">
        <h3>收货地址</h3>
        <el-button type="primary" size="small" @click="showAddressDialog = true">新增地址</el-button>
      </div>

      <div v-if="addresses.length === 0" class="address-empty">
        <el-empty description="暂无收货地址，请先添加" :image-size="80" />
      </div>
      <div v-else class="address-list">
        <div
          v-for="addr in addresses" :key="addr.id"
          class="address-card" :class="{ selected: selectedAddressId === addr.id }"
          @click="selectedAddressId = addr.id"
        >
          <el-radio :model-value="selectedAddressId" :value="addr.id" />
          <div class="address-info">
            <div class="address-contact">
              <strong>{{ addr.name }}</strong>
              <span class="address-phone">{{ addr.phone }}</span>
              <el-tag v-if="addr.isDefault" size="small" type="primary">默认</el-tag>
            </div>
            <div class="address-detail">
              {{ addr.province }}{{ addr.city }}{{ addr.district }} {{ addr.detail }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 商品信息 -->
    <div class="section">
      <h3>订单商品</h3>
      <div class="order-items">
        <div v-for="item in checkedItems" :key="item.id" class="order-item">
          <img :src="item.product.cover" :alt="item.product.name" class="item-cover" />
          <div class="item-info">
            <h4>{{ item.product.name }}</h4>
            <span class="item-price">¥{{ (item.product.price / 100).toFixed(2) }}</span>
            <span class="item-quantity">x{{ item.quantity }}</span>
          </div>
          <span class="item-subtotal">¥{{ (item.product.price * item.quantity / 100).toFixed(2) }}</span>
        </div>
      </div>
    </div>

    <!-- 金额汇总 -->
    <div class="section">
      <h3>订单金额</h3>
      <div class="price-summary">
        <div class="price-row"><span>商品总计</span><span>¥{{ (totalAmount / 100).toFixed(2) }}</span></div>
        <div class="price-row"><span>运费</span><span class="free-tag">免运费</span></div>
        <el-divider />
        <div class="price-row total"><span>实付款</span><span class="total-price">¥{{ (totalAmount / 100).toFixed(2) }}</span></div>
      </div>
    </div>

    <!-- 提交按钮 -->
    <div class="submit-bar">
      <span class="submit-total">应付金额: <strong>¥{{ (totalAmount / 100).toFixed(2) }}</strong></span>
      <el-button type="primary" size="large" :loading="submitting" @click="handleSubmitOrder">提交订单</el-button>
    </div>

    <PaymentDialog ref="paymentRef" v-model="showPayment" :order-id="payingOrderId" @paid="handlePaid" />
    <AddressForm v-model="showAddressDialog" @created="handleAddressCreated" />
  </div>
</template>

<style lang="scss" scoped>
.page-checkout { padding: 16px 0 100px; h2 { margin-bottom: 20px; } }

.section {
  background: #fff; border-radius: 8px; padding: 20px; margin-bottom: 16px;
  h3 { margin-bottom: 12px; font-size: 16px; }
}

.section-header {
  display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;
  h3 { margin: 0; }
}

.address-list { display: flex; flex-direction: column; gap: 8px; }

.address-card {
  display: flex; align-items: flex-start; gap: 8px;
  padding: 12px; border: 2px solid var(--el-border-color-light); border-radius: 8px;
  cursor: pointer; transition: border-color 0.2s;
  &.selected { border-color: var(--el-color-primary); }
}

.address-info { flex: 1; }

.address-contact {
  display: flex; align-items: center; gap: 8px; margin-bottom: 4px;
}

.address-phone, .address-detail { color: var(--el-text-color-secondary); font-size: 13px; }

.address-empty { padding: 20px 0; }

.order-items { display: flex; flex-direction: column; gap: 12px; }

.order-item {
  display: flex; align-items: center; gap: 12px;
  padding-bottom: 12px; border-bottom: 1px solid var(--el-border-color-lighter);
  &:last-child { border-bottom: none; padding-bottom: 0; }
}

.item-cover { width: 64px; height: 64px; object-fit: cover; border-radius: 4px; }

.item-info { flex: 1; h4 { margin: 0 0 4px; font-size: 14px; } }

.item-price { color: var(--el-color-danger); font-size: 13px; }

.item-quantity { color: var(--el-text-color-secondary); font-size: 13px; margin-left: 12px; }

.item-subtotal { font-weight: bold; font-size: 15px; }

.price-summary {
  .price-row { display: flex; justify-content: space-between; padding: 4px 0; }
  .total { font-size: 18px; font-weight: bold; }
}

.total-price, .free-tag { color: var(--el-color-danger); }

.submit-bar {
  position: fixed; bottom: 0; left: 0; right: 0; background: #fff;
  border-top: 1px solid var(--el-border-color-light);
  padding: 16px 20px; display: flex; align-items: center; justify-content: flex-end;
  gap: 16px; max-width: 1200px; margin: 0 auto;
  strong { color: var(--el-color-danger); font-size: 22px; }
}
</style>
