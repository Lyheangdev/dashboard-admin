<script setup lang="ts">
import IconGlobe from '~~/public/icons/globe.svg';

withDefaults(
  defineProps<{
    label: string;
    required?: boolean;
    showAsOptional?: boolean;
    labelClass?: string;
  }>(),
  { showAsOptional: false },
);
</script>

<template>
  <div class="relative flex justify-between h-full flex-col gap-1.5">
    <div class="flex items-center gap-1.5">
      <div class="flex items-center gap-1">
        <small class="ml-0.5 font-medium text-gray-600" :class="[labelClass]">{{ label }}</small>
        <div v-if="showAsOptional" class="flex items-center gap-0.5">
          <IconGlobe class="mt-0.5 size-3.5! text-gray-300" filled />
          <span class="text-xs text-gray-400/70">&#40;Optional&#41;</span>
        </div>
      </div>
      <span v-if="required" class="text-red-600">&ast;</span>
    </div>
    <slot></slot>
  </div>
</template>
