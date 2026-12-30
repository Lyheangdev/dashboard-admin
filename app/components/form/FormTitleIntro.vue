<script setup lang="ts">
interface Props {
  title: string;
  subtitle?: string;
  tag?: string;
}
defineProps<Props>();
</script>

<template>
  <div class="flex items-center justify-between border-b border-gray-200 px-5 py-7">
    <div class="flex flex-col gap-1.5">
      <p
        class="w-fit rounded-l-md rounded-tr-xl bg-linear-to-r from-blue-400/80 to-blue-500 px-2.5 py-1.25 text-sm font-medium text-white"
      >
        {{ tag || 'Default Module' }}
      </p>
      <h3 class="text-4xl font-bold text-gray-600 capitalize">{{ title }}</h3>
    </div>
    <BigDigitalClock />
  </div>
</template>
