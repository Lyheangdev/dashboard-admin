<script setup lang="ts">
import IconTrash from '~~/public/icons/trash.svg';

interface Props {
  isLoading: boolean;
  isOpen: boolean;
}

defineProps<Props>();

defineEmits<{
  (event: 'click'): void;
}>();
</script>

<template>
  <Transition name="fade" mode="out-in">
    <div v-if="isOpen" class="flex items-center gap-2">
      <button
        :disabled="isLoading"
        type="button"
        class="group/clear-form flex size-7 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-blue-100/50 text-sm"
        @click.stop="$emit('click')"
      >
        <IconTrash
          class="size-5! text-blue-400 duration-300 group-hover/clear-form:text-blue-300"
          filled
        />
      </button>
      <div class="h-5 w-px bg-gray-200/70" />
    </div>
  </Transition>
</template>
