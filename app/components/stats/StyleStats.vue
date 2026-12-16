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
    class="relative col-span-1 drop-shadow-xl flex items-center justify-between overflow-hidden rounded-2xl border border-gray-200 bg-white py-4 pr-3 pl-5"
  >
    <div class="z-10 flex flex-col gap-1.5">
      <div
        class="w-fit rounded-lg bg-linear-to-r from-blue-500 to-blue-400 px-3 py-1 text-xs text-white"
      >
        {{ label || 'Default' }}
      </div>
      <h2 class="text-3xl font-bold text-blue-500">{{ value || 0 }}</h2>
      <p class="text-xs text-gray-500">{{ tag }}</p>
    </div>
    <slot></slot>
    <div
      class="absolute top-0 -right-1/6 z-0 size-31 rounded-full bg-blue-50/50 2xl:-right-1/8"
    />
  </div>
</template>
