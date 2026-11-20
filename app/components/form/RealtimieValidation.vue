<script setup lang="ts">
import IconAnimateX from '~~/public/icons/circle-animate-x.svg';
import IconAnimateCheck from '~~/public/icons/circle-check-fill.svg';
import IconFormValidation from '~~/public/icons/data-validation.svg';

interface Props {
  title?: string;
  fields: Array<{ label: string; isValid: boolean }>;
}

defineProps<Props>();
</script>

<template>
  <div class="relative">
    <div class="flex items-center gap-2 pr-5 pl-2.5">
      <IconFormValidation class="size-5! text-gray-400/70" filled />
      <h3 class="text-sm font-medium text-gray-600">{{ title || 'Realtime Validation' }}</h3>
    </div>
    <div class="mt-2 mb-1.5 h-px w-full bg-gray-200/60" />
    <div class="mt-4 flex flex-col gap-3 pr-5 pl-2.5">
      <div
        v-for="validField in fields || []"
        :key="validField.label"
        class="flex w-full items-center gap-1"
      >
        <button
          v-if="validField.isValid"
          class="flex size-6 items-center justify-center rounded-full bg-green-100"
        >
          <IconAnimateCheck class="size-4! text-green-500" filled />
        </button>
        <button v-else class="flex size-6 items-center justify-center rounded-full bg-red-100/40">
          <IconAnimateX class="size-4! text-red-600" filled />
        </button>

        <div class="flex grow flex-col gap-1 pb-1">
          <span class="line-clamp-1 text-xs text-gray-600"
            ><span class="font-semibold">{{ validField.label }}</span
            ><span class="ml-1">checked {{ validField?.isValid ? 'valid' : 'invalid' }}</span></span
          >
          <div
            class="relative flex h-0.75 grow items-center overflow-hidden rounded-full bg-gray-100"
          >
            <div
              :style="{
                width: validField.isValid ? '100%' : '50%',
              }"
              class="h-0.75 rounded-l-full transition-all duration-300 ease-linear"
              :class="[validField?.isValid ? 'bg-green-500' : 'bg-red-500']"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
