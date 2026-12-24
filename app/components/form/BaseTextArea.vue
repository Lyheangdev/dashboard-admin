<script setup lang="ts">
interface InputTextArea {
  name: string;
  placeholder?: string;
  disabled?: boolean;
  inputClass?: string;
  minlength?: number;
  maxlength?: number;
  tabindex?: number;
  row?: number;
}

const props = withDefaults(defineProps<InputTextArea>(), { row: 4 });
const model = defineModel<string>();
</script>

<template>
  <textarea
    v-model="model"
    :name="name"
    :placeholder="placeholder"
    :rows="row"
    :disabled="disabled"
    :maxlength="maxlength"
    class="w-full rounded-md border-none bg-gray-100/80 px-3.5 py-2.5 text-sm text-gray-700 outline-1 outline-gray-300/60 placeholder:text-gray-400 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
    :class="['focus:outline-2 focus:outline-blue-400']"
  />
</template>
