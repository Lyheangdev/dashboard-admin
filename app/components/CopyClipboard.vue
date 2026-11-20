<script setup lang="ts">
import IconClipboard from '~~/public/icons/copy-clipboard.svg';
import IconDoubleCheck from '~~/public/icons/double-check.svg';

import { toast } from '@yusufceng1z/ding-vue';

const props = defineProps<{ text: string }>();

const isCopied = ref(false);

let timeoutId: ReturnType<typeof window.setTimeout> | undefined = undefined;

const cancelTimeout = () => {
  if (typeof window !== 'undefined') {
    timeoutId = window.setTimeout(() => {
      isCopied.value = false;
      window.clearTimeout(timeoutId);
    }, 1000);
  }
};

const copyToClipboard = async (text: string) => {
  isCopied.value = true;
  try {
    await navigator.clipboard.writeText(text);
    cancelTimeout();
    toast.success('Copied to clipboard');
  } catch (error) {
    if (error instanceof Error) {
      toast.error(error?.message, { duration: 1000 });
      console.error('Failed to copy:', error);
    }
  }
};

onBeforeUnmount(() => {
  window.clearTimeout(timeoutId);
});
</script>

<template>
  <button @click.stop="() => copyToClipboard(text)" class="cursor-pointer rounded-sm">
    <IconClipboard
      v-if="!isCopied"
      class="size-4! text-blue-400/70 transition-all duration-200 hover:scale-110 hover:text-gray-600"
      filled
    />
    <IconDoubleCheck
      v-else
      class="size-4! text-blue-400/70 transition-all duration-200 hover:scale-110 hover:text-gray-600"
      filled
    />
  </button>
</template>
