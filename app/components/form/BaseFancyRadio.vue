<script setup lang="ts">
import { RadioGroup, RadioGroupLabel, RadioGroupOption } from '@headlessui/vue';

interface Props {
  disabled?: boolean;
  name?: string;
  trusyLabel?: string;
  falsyLabel?: string;
}

const props = defineProps<Props>();
const model = defineModel<boolean>();

const data = computed(() => [
  { label: props?.falsyLabel ?? 'False', value: false },
  { label: props?.trusyLabel ?? 'True', value: true },
]);
</script>

<template>
  <ClientOnly>
    <div class="relative overflow-hidden rounded-lg border border-gray-200/50 bg-gray-100">
      <RadioGroup :name="name" :disabled="disabled" v-model="model">
        <RadioGroupLabel class="sr-only">Fancy Radio</RadioGroupLabel>
        <div class="flex items-center">
          <RadioGroupOption
            as="template"
            v-for="opt in data"
            v-slot="{ checked }"
            :key="opt.label"
            :value="opt?.value"
            class="flex w-1/2 cursor-pointer items-center justify-center py-1.5"
            :class="{ 'cursor-not-allowed!': disabled }"
          >
            <div
              class="m-0.75 rounded-md text-[13px] select-none"
              :class="[
                { 'bg-blue-400': checked && model, 'bg-gray-300/40': checked && model == false },
              ]"
            >
              <RadioGroupLabel
                as="p"
                class="font-medium"
                :class="[
                  { 'text-white': checked && model, 'text-gray-600': checked && model == false },
                ]"
              >
                {{ opt.label }}
              </RadioGroupLabel>
            </div>
          </RadioGroupOption>
        </div>
      </RadioGroup>
    </div>
  </ClientOnly>
</template>
