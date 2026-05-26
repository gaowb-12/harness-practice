<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { createAddress } from '@/api/address';
import type { Address } from '@/types/models';

defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void;
  (e: 'created', address: Address): void;
}>();

const form = ref({ name: '', phone: '', province: '', city: '', district: '', detail: '', isDefault: false });

async function handleSubmit() {
  try {
    const res = await createAddress(form.value);
    emit('created', res.data.data);
    emit('update:modelValue', false);
    ElMessage.success('地址添加成功');
    form.value = { name: '', phone: '', province: '', city: '', district: '', detail: '', isDefault: false };
  } catch {
    ElMessage.error('地址添加失败');
  }
}
</script>

<template>
  <el-dialog :model-value="modelValue" title="新增收货地址" width="480px" @update:model-value="emit('update:modelValue', $event)">
    <el-form :model="form" label-width="80px">
      <el-form-item label="收货人" required>
        <el-input v-model="form.name" placeholder="请输入收货人姓名" />
      </el-form-item>
      <el-form-item label="手机号" required>
        <el-input v-model="form.phone" placeholder="请输入手机号" />
      </el-form-item>
      <el-form-item label="所在地区" required>
        <el-row :gutter="8">
          <el-col :span="8">
            <el-input v-model="form.province" placeholder="省" />
          </el-col>
          <el-col :span="8">
            <el-input v-model="form.city" placeholder="市" />
          </el-col>
          <el-col :span="8">
            <el-input v-model="form.district" placeholder="区" />
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item label="详细地址" required>
        <el-input v-model="form.detail" placeholder="街道/门牌号" />
      </el-form-item>
      <el-form-item label=" ">
        <el-checkbox v-model="form.isDefault">设为默认地址</el-checkbox>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="emit('update:modelValue', false)">取消</el-button>
      <el-button type="primary" @click="handleSubmit">保存</el-button>
    </template>
  </el-dialog>
</template>
