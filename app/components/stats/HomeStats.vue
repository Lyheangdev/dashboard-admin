<script setup lang="ts">
import IconExternalLine from '~~/public/icons/external-link.svg';

interface Props {
  label?: string;
  total: number;
  href?: string;
  hrefLabel?: string;
}

defineProps<Props>();
</script>

<template>
  <div class="rounded-xl bg-blue-100/70 pt-4 pr-2.5 pb-2.5 pl-5">
    <p class="text-sm font-medium text-blue-500">{{ label || 'Default' }}</p>
    <div class="mt-1.5 flex items-center gap-1.5">
      <h4 class="text-4xl font-bold text-blue-600">
        {{ (total || 0).toFixed(1) || Number(0).toFixed(1) }}
      </h4>
    </div>
    <NuxtLink
      :to="href || '#'"
      class="ml-auto flex w-fit items-center gap-1 rounded-lg bg-white px-3 py-1.5"
    >
      <p class="text-[10px] font-medium text-gray-700">{{ hrefLabel ?? 'See More' }}</p>
      <IconExternalLine class="size-3! text-blue-400" filled />
    </NuxtLink>
  </div>
</template>
