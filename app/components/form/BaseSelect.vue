<script setup lang="ts">
import { Listbox, ListboxButton, ListboxOptions, ListboxOption } from '@headlessui/vue';

import IconChevron from '~~/public/icons/chevron-right.svg';
import IconDoubleCheck from '~~/public/icons/double-check.svg';

interface Props {
  name?: string;
  placeholder?: string;
  disabled?: boolean;
  enableSearch?: boolean;
  values: Array<ISelectValue>;
}
const props = withDefaults(defineProps<Props>(), { enableSearch: false, disabled: false });
const model = defineModel<any>();

const slot = useSlots();
const hasCustomSlot = !!slot.customOption;

const search = ref<string>();
const activeOption = computed(() => props.values.find((opt) => opt?.value == model.value));
const options = computed(() => {
  const keyword = (toValue(search) ?? '').toLocaleLowerCase();
  if (!keyword) return props.values;
  return props.values.filter((opt) => opt?.label?.toLowerCase().includes(keyword));
});

watch(
  model,
  () => {
    search.value = '';
  },
  { immediate: false },
);
</script>

<template>
  <ClientOnly>
    <Listbox v-model="model" :name="name" :disabled="disabled">
      <ListboxButton
        class="z-0! flex cursor-pointer items-center justify-between rounded-lg bg-gray-100 outline-1 outline-gray-300/60 px-3.5 py-2 text-sm"
        :class="[{ 'cursor-not-allowed!': disabled }]"
        v-slot="{ open }"
      >
        <span class="text-gray-500">{{ activeOption ? activeOption?.label : placeholder }}</span>
        <div
          class="ease flex items-center justify-center transition-transform duration-200"
          :class="[open ? '-rotate-90' : 'rotate-90']"
        >
          <IconChevron class="size-4! text-gray-500" filled />
        </div>
      </ListboxButton>
      <Transition name="fade" mode="out-in">
        <ListboxOptions
          class="absolute top-full z-40! mt-1 flex max-h-92 w-full scrollbar-none scrollbar-thumb-gray-200 flex-col gap-0.5 overflow-y-auto rounded-xl border border-gray-200 bg-white text-sm drop-shadow-2xl"
        >
          <div v-if="enableSearch" class="sticky top-0 bg-white">
            <div class="px-1.5 pt-1.5">
              <GlobalLocalSearchInput
                v-model="search"
                inputClass="w-full min-w-fit bg-gray-100/70!"
              />
            </div>
            <div class="z-20 mt-1.5 h-px w-full bg-gray-200/60" />
          </div>

          <div v-if="values?.length" class="flex flex-col gap-0.5 p-2">
            <ListboxOption
              v-for="tvalue in [{ label: '', value: '', disabled: false }, ...(options || [])]"
              :key="tvalue.label"
              :value="tvalue.value"
              :disabled="tvalue.disabled"
            >
              <slot
                name="customOption"
                :isActive="model == tvalue?.value"
                :label="tvalue?.label"
                :value="tvalue?.value"
              ></slot>
              <div
                v-if="!hasCustomSlot"
                class="flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-sm text-gray-700 transition-colors duration-300 ease-linear hover:bg-blue-50"
                :class="[{ 'bg-blue-50! font-medium text-blue-400!': model == tvalue?.value }]"
              >
                <span :class="[{ 'font-normal! text-gray-400!': !tvalue?.label }]">
                  {{ tvalue?.label ? tvalue?.label : 'Default option' }}
                </span>
                <IconDoubleCheck
                  v-if="model === tvalue?.value"
                  class="size-4! text-blue-400"
                  filled
                />
              </div>
            </ListboxOption>
          </div>
          <template v-else>
            <ListboxOption class="text-center">
              <p class="py-3">No data found</p>
            </ListboxOption>
          </template>
        </ListboxOptions>
      </Transition>
    </Listbox>
  </ClientOnly>
</template>
