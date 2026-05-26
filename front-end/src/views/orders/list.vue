<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getOrderList, cancelOrder, confirmReceive } from '@/api/order';
import type { OrderInfo, OrderStatus } from '@/types/models';

const router = useRouter();

const orders = ref<OrderInfo[]>([]);
const loading = ref(false);
const activeStatus = ref<string>('');
const page = ref(1);
const total = ref(0);

const statusTabs = [
  { label: '全部', value: '' },
  { label: '待付款', value: 'pending' },
  { label: '已付款', value: 'paid' },
  { label: '已发货', value: 'shipped' },
  { label: '已完成', value: 'received' },
];

const statusMap: Record<OrderStatus, string> = {
  pending: '待付款',
  paid: '已付款',
  shipped: '已发货',
  received: '已收货',
  cancelled: '已取消',
  refunding: '退款中',
  refunded: '已退款',
};

async function fetchOrders() {
  loading.value = true;
  try {
    const res = await getOrderList({
      page: page.value,
      status: activeStatus.value || undefined,
    });
    orders.value = res.data.data.list;
    total.value = res.data.data.total;
  } catch {
    ElMessage.error('获取订单列表失败');
  } finally {
    loading.value = false;
  }
}

function handleStatusChange(status: string) {
  activeStatus.value = status;
  page.value = 1;
  fetchOrders();
}

async function handleCancel(id: number) {
  try {
    await cancelOrder(id);
    ElMessage.success('订单已取消');
    fetchOrders();
  } catch {
    ElMessage.error('取消订单失败');
  }
}

async function handleConfirmReceive(id: number) {
  try {
    await confirmReceive(id);
    ElMessage.success('已确认收货');
    fetchOrders();
  } catch {
    ElMessage.error('操作失败');
  }
}

onMounted(() => fetchOrders());
</script>

<template>
  <div class="page-orders">
    <h2>我的订单</h2>

    <div class="status-tabs">
      <el-tag
        v-for="tab in statusTabs"
        :key="tab.value"
        :type="activeStatus === tab.value ? 'primary' : 'info'"
        class="status-tag"
        @click="handleStatusChange(tab.value)"
      >
        {{ tab.label }}
      </el-tag>
    </div>

    <div v-loading="loading">
      <el-empty v-if="orders.length === 0" description="暂无订单" />

      <el-card v-for="order in orders" :key="order.id" class="order-card">
        <div class="order-header">
          <span>订单号: {{ order.orderNo }}</span>
          <el-tag>{{ statusMap[order.status] }}</el-tag>
        </div>

        <div
          v-for="item in order.items"
          :key="item.id"
          class="order-item"
          @click="router.push(`/orders/${order.id}`)"
        >
          <img :src="item.productCover" :alt="item.productName" class="order-item-cover" />
          <div class="order-item-info">
            <span>{{ item.productName }}</span>
            <span>×{{ item.quantity }}</span>
          </div>
          <span class="order-item-price">¥{{ (item.price / 100).toFixed(2) }}</span>
        </div>

        <div class="order-footer">
          <span>共 {{ order.items.length }} 件商品</span>
          <span class="order-total">
            合计: <strong>¥{{ (order.totalAmount / 100).toFixed(2) }}</strong>
          </span>
          <div class="order-actions">
            <el-button
              v-if="order.status === 'pending'"
              type="danger"
              size="small"
              @click="handleCancel(order.id)"
            >
              取消订单
            </el-button>
            <el-button
              v-if="order.status === 'shipped'"
              type="primary"
              size="small"
              @click="handleConfirmReceive(order.id)"
            >
              确认收货
            </el-button>
          </div>
        </div>
      </el-card>
    </div>

    <div v-if="total > 10" class="pagination">
      <el-pagination
        v-model:current-page="page"
        :total="total"
        :page-size="10"
        layout="prev, pager, next"
        @current-change="fetchOrders"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.page-orders {
  padding: 16px 0;

  h2 {
    margin-bottom: 16px;
  }
}

.status-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;

  .status-tag {
    cursor: pointer;
  }
}

.order-card {
  margin-bottom: 12px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  margin-bottom: 8px;
}

.order-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  cursor: pointer;
}

.order-item-cover {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
}

.order-item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.order-item-price {
  font-weight: bold;
}

.order-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 8px;
  border-top: 1px solid var(--el-border-color-lighter);
}

.order-total strong {
  color: var(--el-color-danger);
  font-size: 18px;
}

.order-actions {
  display: flex;
  gap: 8px;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 16px;
}
</style>
