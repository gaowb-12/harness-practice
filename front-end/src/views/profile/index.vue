<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { useAuthStore } from '@/stores/auth';
import { getProfile, updateProfile } from '@/api/auth';

const authStore = useAuthStore();

const loading = ref(false);
const form = ref({
  username: '',
  email: '',
});

async function fetchProfile() {
  loading.value = true;
  try {
    const res = await getProfile();
    authStore.userInfo = res.data.data;
    form.value = {
      username: res.data.data.username,
      email: res.data.data.email,
    };
  } catch {
    ElMessage.error('获取个人信息失败');
  } finally {
    loading.value = false;
  }
}

async function handleSave() {
  try {
    await updateProfile(form.value);
    ElMessage.success('保存成功');
    fetchProfile();
  } catch {
    ElMessage.error('保存失败');
  }
}

onMounted(() => fetchProfile());
</script>

<template>
  <div class="page-profile">
    <h2>个人信息</h2>

    <el-card v-loading="loading">
      <el-form :model="form" label-width="80px" style="max-width: 500px">
        <el-form-item label="用户名">
          <el-input v-model="form.username" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSave">保存修改</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
.page-profile {
  padding: 16px 0;

  h2 {
    margin-bottom: 16px;
  }
}
</style>
