<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getOrderDetail, cancelOrder, confirmReceive, payOrder } from '@/api/order';
import type { OrderInfo, OrderStatus } from '@/types/models';

const route = useRoute();

const order = ref<OrderInfo | null>(null);
const loading = ref(false);

const statusMap: Record<OrderStatus, string> = {
  pending: '待付款',
  paid: '已付款',
  shipped: '已发货',
  received: '已收货',
  cancelled: '已取消',
  refunding: '退款中',
  refunded: '已退款',
};

async function fetchOrder() {
  const id = Number(route.params.id);
  if (!id) return;

  loading.value = true;
  try {
    const res = await getOrderDetail(id);
    order.value = res.data.data;
  } catch {
    ElMessage.error('获取订单详情失败');
  } finally {
    loading.value = false;
  }
}

async function handleCancel() {
  if (!order.value) return;
  try {
    await cancelOrder(order.value.id);
    ElMessage.success('订单已取消');
    fetchOrder();
  } catch {
    ElMessage.error('取消订单失败');
  }
}

async function handlePay() {
  if (!order.value) return;
  try {
    await payOrder(order.value.id);
    ElMessage.success('支付成功');
    fetchOrder();
  } catch {
    ElMessage.error('支付失败');
  }
}

async function handleConfirmReceive() {
  if (!order.value) return;
  try {
    await confirmReceive(order.value.id);
    ElMessage.success('已确认收货');
    fetchOrder();
  } catch {
    ElMessage.error('操作失败');
  }
}

onMounted(() => fetchOrder());
</script>

<template>
  <div v-loading="loading" class="page-order-detail">
    <el-card v-if="order">
      <div class="order-header">
        <h2>订单详情</h2>
        <el-tag size="large">{{ statusMap[order.status] }}</el-tag>
      </div>

      <el-descriptions :column="2" border>
        <el-descriptions-item label="订单编号">{{ order.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="下单时间">{{ order.createdAt }}</el-descriptions-item>
        <el-descriptions-item label="收货地址">{{ order.address }}</el-descriptions-item>
        <el-descriptions-item label="订单金额">
          <span class="amount">¥{{ (order.totalAmount / 100).toFixed(2) }}</span>
        </el-descriptions-item>
      </el-descriptions>

      <h3 style="margin-top: 24px">商品列表</h3>
      <div v-for="item in order.items" :key="item.id" class="order-item">
        <img :src="item.productCover" :alt="item.productName" class="item-cover" />
        <div class="item-info">
          <span>{{ item.productName }}</span>
          <span class="item-price">¥{{ (item.price / 100).toFixed(2) }} × {{ item.quantity }}</span>
        </div>
      </div>

      <div class="order-actions">
        <el-button v-if="order.status === 'pending'" type="primary" @click="handlePay">去付款</el-button>
        <el-button v-if="order.status === 'pending'" type="danger" @click="handleCancel">
          取消订单
        </el-button>
        <el-button
          v-if="order.status === 'shipped'"
          type="primary"
          @click="handleConfirmReceive"
        >
          确认收货
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
.page-order-detail {
  padding: 16px 0;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.amount {
  color: var(--el-color-danger);
  font-weight: bold;
  font-size: 18px;
}

.order-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.item-cover {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
}

.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.item-price {
  color: var(--el-text-color-secondary);
}

.order-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  justify-content: flex-end;
}
</style>
