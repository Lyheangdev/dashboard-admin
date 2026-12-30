<script setup lang="ts">
import IconCheck from '~~/public/icons/status/cicle-check.svg';

interface InputText {
  type?: 'text' | 'password' | 'number' | 'email';
  name: string;
  placeholder?: string;
  disabled?: boolean;
  inputClass?: string;
  minlength?: number;
  maxlength?: number;
  tabindex?: number;
  min?: number;
  max?: number;
  showAutoCheck?: boolean;
}

withDefaults(defineProps<InputText>(), { showAutoCheck: false });
const model = defineModel<string | number>();
const slot = useSlots();

const hasLeading = !!slot?.leading;
const hasTrailing = !!slot?.trailing;
</script>

<template>
  <div class="relative">
    <div
      class="relative flex w-full items-center gap-2 overflow-hidden rounded-lg bg-gray-100 px-3.5 py-2 outline-1 outline-gray-300/60 focus-within:outline-2 focus-within:outline-blue-400"
      :class="[{ 'bg-gray-200/80!': disabled }]"
    >
      <slot name="leading"></slot>
      <div v-if="hasLeading" class="h-[70%] w-px bg-gray-300/70" />
      <input
        :type="type || 'text'"
        v-model="model"
        :name="name"
        :min="min"
        :max="max"
        :disabled="disabled"
        :placeholder="placeholder"
        :minlength="minlength"
        :maxlength="maxlength"
        :tabindex="tabindex"
        class="mb-0.5 h-full grow rounded-xs border-none text-sm leading-[100%]! text-gray-700 placeholder:text-sm placeholder:leading-[100%]! placeholder:text-gray-400 placeholder:capitalize focus:border-none focus:ring-0 focus:outline-0 disabled:cursor-not-allowed!"
        :class="[{ 'ml-1': hasLeading, 'mr-1': hasTrailing }, inputClass]"
      />
      <div v-if="hasTrailing" class="h-[70%] w-px bg-gray-300/70" />
      <slot name="trailing"> </slot>
    </div>

    <div
      v-if="showAutoCheck"
      class="absolute top-1/2 right-1.5 flex -translate-y-1/2 items-center gap-1 rounded-md bg-green-400 px-1.5 py-0.5 text-gray-400"
    >
      <IconCheck class="mt-0.5! size-3.5! text-white" filled />
      <span class="text-[11px] text-white">Auto</span>
    </div>
  </div>
</template>
