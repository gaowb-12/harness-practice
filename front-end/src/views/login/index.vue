<script setup lang="ts">
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { useAuthStore } from '@/stores/auth';
import { register } from '@/api/auth';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const isLogin = ref(true);
const loading = ref(false);
const form = ref({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
});

async function handleLogin() {
  if (!form.value.username || !form.value.password) {
    ElMessage.warning('请输入用户名和密码');
    return;
  }

  loading.value = true;
  try {
    await authStore.login(form.value.username, form.value.password);
    ElMessage.success('登录成功');
    const redirect = (route.query.redirect as string) || '/';
    router.push(redirect);
  } catch {
    ElMessage.error('登录失败，请检查用户名和密码');
  } finally {
    loading.value = false;
  }
}

async function handleRegister() {
  if (!form.value.username || !form.value.email || !form.value.password) {
    ElMessage.warning('请填写所有必填项');
    return;
  }
  if (form.value.password !== form.value.confirmPassword) {
    ElMessage.warning('两次输入的密码不一致');
    return;
  }

  loading.value = true;
  try {
    await register({
      username: form.value.username,
      email: form.value.email,
      password: form.value.password,
    });
    ElMessage.success('注册成功，请登录');
    isLogin.value = true;
  } catch {
    ElMessage.error('注册失败');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="page-login">
    <el-card class="login-card">
      <h2>{{ isLogin ? '登录' : '注册' }}</h2>

      <el-form :model="form" label-width="0">
        <el-form-item>
          <el-input v-model="form.username" placeholder="用户名" size="large" />
        </el-form-item>

        <el-form-item v-if="!isLogin">
          <el-input v-model="form.email" placeholder="邮箱" size="large" />
        </el-form-item>

        <el-form-item>
          <el-input
            v-model="form.password"
            type="password"
            placeholder="密码"
            size="large"
            show-password
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <el-form-item v-if="!isLogin">
          <el-input
            v-model="form.confirmPassword"
            type="password"
            placeholder="确认密码"
            size="large"
            show-password
          />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            class="submit-btn"
            @click="isLogin ? handleLogin() : handleRegister()"
          >
            {{ isLogin ? '登录' : '注册' }}
          </el-button>
        </el-form-item>
      </el-form>

      <div class="login-switch">
        <span v-if="isLogin">
          还没有账号？<el-button text type="primary" @click="isLogin = false">去注册</el-button>
        </span>
        <span v-else>
          已有账号？<el-button text type="primary" @click="isLogin = true">去登录</el-button>
        </span>
      </div>
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
.page-login {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 120px);
}

.login-card {
  width: 400px;

  h2 {
    text-align: center;
    margin-bottom: 24px;
  }
}

.submit-btn {
  width: 100%;
}

.login-switch {
  text-align: center;
  margin-top: 8px;
}
</style>
