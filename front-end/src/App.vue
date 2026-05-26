<script setup lang="ts">
import AppHeader from '@/components/layout/AppHeader.vue';
</script>

<template>
  <div id="app-container">
    <AppHeader />
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<style lang="scss" scoped>
#app-container {
  min-height: 100vh;
  background-color: var(--el-bg-color-page);
}

.main-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px;
  min-height: calc(100vh - 60px);
}
</style>
