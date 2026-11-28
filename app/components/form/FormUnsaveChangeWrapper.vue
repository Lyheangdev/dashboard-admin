<script setup lang="ts">
import IconLoader from '~~/public/icons/loader.svg';
import IconWarning from '~~/public/icons/form/error-field.svg';

interface Props {
  isLoading: boolean;
  title?: string;
  subtitle?: string;
  openModal?: boolean;
  allowDirtyNavigation: boolean;
  isFormDirty?: boolean;
  unsaveChangeBtnLabel?: string;
  saveChangeBtnLabel?: string;
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Unsaved Change',
  subtitle: 'Do you want to save what you have changed?',
  unsaveChangeBtnLabel: 'Ignore',
  saveChangeBtnLabel: 'Confirm',
});

const emit = defineEmits<{
  (event: 'unsaveChanged'): void;
  (event: 'saveChanged'): void;
  (event: 'showModal', open: boolean): void;
}>();

useUnsavedChanges(
  computed(() => (props?.allowDirtyNavigation ? false : props?.isFormDirty)),
  () => {
    emit('showModal', true);
  },
);
</script>

<template>
  <Modal
    :title="title"
    :subtitle="subtitle"
    :model-value="openModal"
    @update:model-value="$emit('showModal', !openModal)"
    hide-close-button
  >
    <div class="flex items-center gap-1.5 px-5 py-1.5">
      <button
        @click.stop="$emit('unsaveChanged')"
        class="max-w-1/2 shrink-0 grow cursor-pointer rounded-lg bg-blue-400 py-2 text-sm text-white"
      >
        {{ unsaveChangeBtnLabel }}
      </button>

      <button
        @click.stop="$emit('saveChanged')"
        class="flex max-w-1/2 shrink-0 grow cursor-pointer items-center justify-center rounded-lg bg-red-600 py-2 text-sm text-white"
      >
        <div v-if="isLoading" class="flex items-center gap-1.5">
          <IconLoader class="size-4! animate-spin text-white" filled />
          <span class="animate-pulse text-white">Pending ...</span>
        </div>
        <span v-else>{{ saveChangeBtnLabel }}</span>
      </button>
    </div>
  </Modal>
  <slot></slot>
</template>
