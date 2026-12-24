<script setup lang="ts">
interface Props {
  label: string;
  value: string;
  tag?: string;
}

defineProps<Props>();
</script>

<template>
  <div
    class="relative col-span-1 flex items-center justify-between overflow-hidden rounded-xl border-[1.75px] border-blue-300 bg-white py-3 pr-3 pl-3 md:rounded-2xl md:py-4 md:pl-5"
  >
    <div class="z-10 flex flex-col gap-1.5">
      <div
        class="w-fit rounded-md bg-linear-to-r from-blue-500 to-blue-400 px-2 py-1 text-xs text-white md:rounded-lg md:px-3"
      >
        {{ label || 'Default' }}
      </div>
      <h2 class="text-3xl font-bold text-blue-500">{{ value || 0 }}</h2>
      <p class="text-xs text-gray-500">{{ tag }}</p>
    </div>
    <slot></slot>
  </div>
</template>
