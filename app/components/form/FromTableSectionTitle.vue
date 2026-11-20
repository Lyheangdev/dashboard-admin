<script setup lang="ts">
interface Props {
  title: string;
  subtitle: string;
}
defineProps<Props>();
</script>

<template>
  <div>
    <h4 class="font-semibold text-gray-700 uppercase">{{ title }}</h4>
    <p class="text-xs text-gray-500">{{ subtitle }}</p>
  </div>
</template>
