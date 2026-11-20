<script setup lang="ts">
interface Props {
  title: string;
  subtitle: string;
}
defineProps<Props>();
</script>

<template>
  <div class="border-b border-gray-100 px-5 py-7">
    <h3 class="text-2xl font-bold text-gray-600">{{ title }}</h3>
    <p class="text-sm text-gray-400">{{ subtitle }}</p>
  </div>
</template>
