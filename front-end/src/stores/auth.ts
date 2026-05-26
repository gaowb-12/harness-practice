import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { login as loginApi, getProfile } from '@/api/auth';
import type { UserInfo } from '@/types/models';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string>(localStorage.getItem('token') || '');
  const refreshToken = ref<string>(localStorage.getItem('refreshToken') || '');
  const userInfo = ref<UserInfo | null>(null);

  const isLoggedIn = computed(() => !!token.value);

  function setTokens(access: string, refresh: string) {
    token.value = access;
    refreshToken.value = refresh;
    localStorage.setItem('token', access);
    localStorage.setItem('refreshToken', refresh);
  }

  async function login(username: string, password: string) {
    const res = await loginApi({ username, password });
    const { accessToken: at, refreshToken: rt, userInfo: info } = res.data.data;
    setTokens(at, rt);
    userInfo.value = info;
  }

  async function fetchProfile() {
    if (!token.value) return;
    try {
      const res = await getProfile();
      userInfo.value = res.data.data;
    } catch {
      // Token 无效时清除
    }
  }

  function logout() {
    token.value = '';
    refreshToken.value = '';
    userInfo.value = null;
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
  }

  return {
    token,
    refreshToken,
    userInfo,
    isLoggedIn,
    login,
    fetchProfile,
    logout,
  };
});
