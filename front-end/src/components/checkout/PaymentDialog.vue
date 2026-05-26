<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps<{
  modelValue: boolean;
  orderId: number | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void;
  (e: 'paid', orderId: number): void;
}>();

const counting = ref(false);
const seconds = ref(0);
const result = ref<'success' | 'fail' | null>(null);
let timer: ReturnType<typeof setInterval> | null = null;

function start() {
  counting.value = true;
  seconds.value = 3;
  timer = setInterval(() => {
    seconds.value--;
    if (seconds.value <= 0) {
      clearInterval(timer!);
      resolvePayment();
    }
  }, 1000);
}

function resolvePayment() {
  counting.value = false;
  result.value = 'success';
  setTimeout(() => {
    emit('update:modelValue', false);
    emit('paid', props.orderId!);
  }, 1500);
}

function close() {
  if (timer) clearInterval(timer);
  emit('update:modelValue', false);
}

defineExpose({ start });
</script>

<template>
  <el-dialog
    :model-value="modelValue"
    title="收银台"
    width="400px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :show-close="!!result"
    @close="close"
  >
    <div class="payment-content">
      <template v-if="result === null">
        <div v-if="counting" class="payment-countdown">
          <span class="spinner" />
          <p>正在支付...</p>
          <p class="countdown-num">{{ seconds }}s</p>
        </div>
        <div v-else class="payment-loading">
          <span class="spinner" />
          <p>正在处理支付...</p>
        </div>
      </template>
      <template v-else-if="result === 'success'">
        <span class="icon-success">&#10003;</span>
        <p class="payment-success">支付成功!</p>
        <p class="payment-hint">即将跳转到订单详情...</p>
      </template>
      <template v-else>
        <span class="icon-fail">&#10007;</span>
        <p class="payment-fail">支付失败</p>
        <p class="payment-hint">请稍后重试</p>
      </template>
    </div>
  </el-dialog>
</template>

<style lang="scss" scoped>
.payment-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px 0;
  text-align: center;

  p { margin-top: 12px; }
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid var(--el-border-color-light);
  border-top-color: var(--el-color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.countdown-num {
  font-size: 24px;
  font-weight: bold;
  color: var(--el-color-primary);
}

.icon-success {
  font-size: 40px;
  color: #67C23A;
  font-weight: bold;
}

.icon-fail {
  font-size: 40px;
  color: #F56C6C;
  font-weight: bold;
}

.payment-success { color: #67C23A; font-size: 18px; font-weight: bold; }
.payment-fail { color: #F56C6C; font-size: 18px; font-weight: bold; }
.payment-hint { color: var(--el-text-color-secondary); font-size: 13px; }
</style>
