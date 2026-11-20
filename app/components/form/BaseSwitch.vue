<script setup lang="ts">
import { Switch } from '@headlessui/vue';

interface Props {
  disabled?: boolean;
}

const props = defineProps<Props>();

const model = defineModel<boolean>();
</script>

<template>
  <div>
    <Switch
      :disabled="disabled"
      v-model="model"
      :class="[model ? 'bg-blue-400' : 'bg-gray-200', { 'cursor-not-allowed!': disabled }]"
      class="relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-white/75"
    >
      <span class="sr-only">Switch</span>
      <span
        aria-hidden="true"
        :class="model ? 'translate-x-6' : 'translate-x-0'"
        class="pointer-events-none inline-block size-7 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out"
      />
    </Switch>
  </div>
</template>
