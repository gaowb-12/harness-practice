<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useCartStore } from '@/stores/cart';
import { ElMessage } from 'element-plus';

const router = useRouter();
const authStore = useAuthStore();
const cartStore = useCartStore();

onMounted(() => { cartStore.fetch(); });

function handleLogout() {
  authStore.logout();
  ElMessage.success('已退出登录');
  router.push('/login');
}
</script>

<template>
  <el-header class="app-header">
    <div class="header-inner">
      <div class="header-left" @click="router.push('/')">
        <h1 class="logo">简易商城</h1>
      </div>

      <div class="header-right">
        <el-button text @click="router.push('/cart')">
          购物车
          <el-badge v-if="cartStore.totalCount > 0" :value="cartStore.totalCount" />
        </el-button>
        <el-button text @click="router.push('/orders')">我的订单</el-button>

        <template v-if="authStore.isLoggedIn">
          <el-button text @click="router.push('/profile')">
            {{ authStore.userInfo?.username || '个人信息' }}
          </el-button>
          <el-button text type="danger" @click="handleLogout">退出</el-button>
        </template>
        <template v-else>
          <el-button type="primary" @click="router.push('/login')">登录</el-button>
        </template>
      </div>
    </div>
  </el-header>
</template>

<style lang="scss" scoped>
.app-header {
  background: #fff;
  border-bottom: 1px solid var(--el-border-color-light);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 60px;
}

.logo {
  font-size: 20px;
  color: var(--el-color-primary);
  cursor: pointer;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
