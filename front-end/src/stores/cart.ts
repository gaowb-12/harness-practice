import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { getCart, addToCart, updateCartItem, removeCartItem, clearCart } from '@/api/cart';
import type { CartItem } from '@/types/models';

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([]);
  const loading = ref(false);

  const totalCount = computed(() =>
    items.value.reduce((sum, item) => sum + item.quantity, 0),
  );

  const totalPrice = computed(() =>
    items.value
      .filter((item) => item.checked)
      .reduce((sum, item) => sum + item.product.price * item.quantity, 0),
  );

  const checkedItems = computed(() => items.value.filter((item) => item.checked));

  async function fetch() {
    loading.value = true;
    try {
      const res = await getCart();
      items.value = res.data.data;
    } finally {
      loading.value = false;
    }
  }

  async function add(productId: number, quantity: number = 1) {
    await addToCart({ productId, quantity });
    await fetch();
  }

  async function updateQuantity(id: number, quantity: number) {
    await updateCartItem(id, { quantity });
    await fetch();
  }

  async function remove(id: number) {
    await removeCartItem(id);
    await fetch();
  }

  async function clear() {
    await clearCart();
    items.value = [];
  }

  function toggleCheck(id: number) {
    const item = items.value.find((i) => i.id === id);
    if (item) {
      item.checked = !item.checked;
    }
  }

  function toggleCheckAll(checked: boolean) {
    items.value.forEach((item) => {
      item.checked = checked;
    });
  }

  return {
    items,
    loading,
    totalCount,
    totalPrice,
    checkedItems,
    fetch,
    add,
    updateQuantity,
    remove,
    clear,
    toggleCheck,
    toggleCheckAll,
  };
});
