<script setup lang="ts">
import IconChevronLeft from '~~/public/icons/chevron-left.svg';
import IconTrash from '~~/public/icons/trash.svg';

interface Props {
  isloading: boolean;
  hideClearButton?: boolean;
}

withDefaults(defineProps<Props>(), { hideClearButton: false });
defineEmits<{ (event: 'clear'): void }>();
</script>

<template>
  <div
    class="flex items-center justify-between rounded-t-2xl border-b border-b-gray-100 bg-white px-5 pt-3 pb-2.5"
  >
    <button
      :disabled="isloading"
      type="button"
      class="flex cursor-pointer items-center gap-1.5"
      @click.stop="$router.back"
    >
      <div class="flex size-6 items-center justify-center rounded-full bg-blue-400">
        <IconChevronLeft class="mt-0.5 size-4! text-white" filled />
      </div>
      <span class="text-blue-400 duration-300 hover:text-blue-300">Go Back</span>
    </button>

    <div class="flex items-center gap-2.5">
      <button
        v-if="!hideClearButton"
        @click.stop="$emit('clear')"
        :disabled="isloading"
        type="button"
        class="group/clear-form flex cursor-pointer items-center gap-1.5 text-sm"
      >
        <IconTrash
          class="size-5! text-blue-400 duration-300 group-hover/clear-form:text-blue-300"
          filled
        />
        <span class="text-blue-500 duration-300 group-hover/clear-form:text-blue-300">Clear</span>
      </button>

      <div v-if="!hideClearButton" class="h-6 w-px bg-gray-200/80" />

      <slot name="rigt-edge"></slot>
    </div>
  </div>
</template>
