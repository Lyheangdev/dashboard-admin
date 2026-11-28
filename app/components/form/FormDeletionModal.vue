<script setup lang="ts">
import IconExclaim from '~~/public/icons/exclaim-animate.svg';
import IconLoader from '~~/public/icons/loader.svg';

interface Props {
  isLoading: boolean;
  isSingleDelete: boolean;
  dimissBtnLabel?: string;
  confirmBtnLabel?: string;
  title?: string;
  subtitle?: string;
}
withDefaults(defineProps<Props>(), {
  dimissBtnLabel: 'Dismiss',
  confirmBtnLabel: 'Confirm',
});

defineEmits<{
  (event: 'dismiss'): void;
  (event: 'confirm'): void;
}>();

const model = defineModel<boolean>({ required: true });
</script>

<template>
  <Modal
    v-model="model"
    hide-close-button
    header-class="pt-6"
    :title="title || (!!isSingleDelete ? 'Delete Record!' : 'Delete Records')"
    :subtitle="
      subtitle ||
      `This action will permanently delete your ${!!isSingleDelete ? 'record' : 'records'}?`
    "
  >
    <template #icon-title>
      <div class="flex size-11 items-center justify-center rounded-full bg-red-50">
        <IconExclaim class="size-9! text-red-600" filled />
      </div>
    </template>
    <div class="flex items-center gap-1.5 py-1.5 px-5">
      <button
        @click.stop="$emit('dismiss')"
        class="grow cursor-pointer rounded-lg bg-blue-400 py-2 text-sm text-white"
      >
        {{ dimissBtnLabel }}
      </button>

      <button
        @click.stop="$emit('confirm')"
        class="flex grow cursor-pointer items-center justify-center rounded-lg bg-red-600 py-2 text-sm text-white"
      >
        <IconLoader v-if="isLoading" class="size-4! animate-spin text-white" filled />
        <span v-else>{{ confirmBtnLabel }}</span>
      </button>
    </div>
  </Modal>
</template>
