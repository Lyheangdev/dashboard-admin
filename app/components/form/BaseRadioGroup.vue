<script setup lang="ts">
import { RadioGroup, RadioGroupLabel, RadioGroupOption } from '@headlessui/vue';

interface IRadioData {
  label: string;
  value: string | number | boolean;
}

interface Props {
  disabled?: boolean;
  data: IRadioData[];
}

const props = defineProps<Props>();
const model = defineModel<string | number | boolean>();
</script>

<template>
  <ClientOnly>
    <div
      class="relative max-w-3/5 overflow-hidden rounded-lg border border-gray-200/40 bg-gray-100"
    >
      <RadioGroup :disabled="disabled" v-model="model">
        <RadioGroupLabel class="sr-only">Radio group</RadioGroupLabel>
        <div class="flex items-center">
          <RadioGroupOption
            as="template"
            v-for="opt in data"
            v-slot="{ checked }"
            :key="opt.label"
            :value="opt?.value"
            class="flex w-1/2 cursor-pointer items-center justify-center py-2"
            :class="{ 'cursor-not-allowed!': disabled }"
          >
            <div
              class="m-0.75 rounded-md text-[13px] select-none"
              :class="[{ 'bg-blue-400': checked }]"
            >
              <RadioGroupLabel
                as="p"
                :class="checked ? 'text-white' : 'text-gray-700'"
                class="font-medium"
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
