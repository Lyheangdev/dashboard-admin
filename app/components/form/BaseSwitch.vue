<script setup lang="ts">
import { Switch } from '@headlessui/vue';

interface Props {
  disabled?: boolean;
  size?: 'small' | 'medium';
}

const props = withDefaults(defineProps<Props>(), { size: 'medium' });

const model = defineModel<boolean>();
</script>

<template>
  <ClientOnly>
    <Switch
      :disabled="disabled"
      v-model="model"
      :class="[
        model ? 'bg-blue-400' : 'bg-gray-200',
        { 'cursor-not-allowed!': disabled, 'h-8 w-14': size == 'medium' },
        { 'cursor-not-allowed!': disabled, 'h-5.5 w-9': size == 'small' },
      ]"
      class="relative inline-flex shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-white/75"
    >
      <span class="sr-only">Switch</span>
      <span
        aria-hidden="true"
        :class="[
          { 'size-7': size == 'medium' },
          { 'size-4.5': size == 'small' },
          { 'translate-x-6': size == 'medium' && model },
          { 'translate-x-3.5': size == 'small' && model },
        ]"
        class="pointer-events-none inline-block translate-x-0 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out"
      />
    </Switch>
  </ClientOnly>
</template>
