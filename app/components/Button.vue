<script setup lang="ts">
interface Props {
  href?: string;
  label?: string;
}
defineProps<Props>();
defineEmits<{
  (event: 'click'): void;
}>();
</script>

<template>
  <NuxtLink
    v-if="Boolean(href)"
    :to="href"
    class="flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-400 px-3 py-2 text-sm text-white"
  >
    <slot name="leading-icon"></slot>
    <span>{{ label }}</span>
    <slot name="trailing-icon"></slot>
  </NuxtLink>
  <button
    v-else
    class="flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-400 px-3 py-2 text-sm text-white"
    @click.stop="$emit('click')"
  >
    <slot name="leading-icon"></slot>
    <span>{{ label }}</span>
    <slot name="trailing-icon"></slot>
  </button>
</template>
