<script setup lang="ts">
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue';

import IconFilter from '~~/public/icons/filter-animate.svg';
import IconUpDown from '~~/public/icons/up-down.svg';
import IconDoubleCheck from '~~/public/icons/double-check.svg';
import IconCross from '~~/public/icons/x-close.svg';

type Data = {
  label: string;
  value: any;
};

interface Props {
  isLoading?: boolean;
  defaultSelect?: any;
  defaultLable?: string;
  fieldDisplay?: string;
  items: Data[];
  popupClass?: string;
  buttonClass?: string;
}

const props = withDefaults(defineProps<Props>(), {
  defaultSelect: undefined,
  fieldDisplay: 'Default Field',
  defaultLable: 'Filter default',
});

const emit = defineEmits<{
  (event: 'select', value: any): void;
}>();

const selected = ref<Data>();

const handleSelect = (data: Data, cb: () => void) => {
  selected.value = data;
  emit('select', selected.value.value);
  cb();
};

const handleSelectDefault = (cb: () => void) => {
  selected.value = { label: 'Select default', value: undefined };
  emit('select', selected.value.value);
  cb();
};

watch(
  () => props.defaultSelect,
  (defaultSelect) => {
    if (!defaultSelect) return;
    const selectDefault = (props.items || []).find((opt) => opt?.value == defaultSelect);
    selected.value = selectDefault;
  },
  { immediate: true },
);

const slot = useSlots();
const isIconSlot = !!slot?.icon;
</script>

<template>
  <Popover v-slot="{ close }" class="relative flex">
    <PopoverButton
      class="grow border-0 ring-0 outline-0"
      :class="{ 'pointer-events-none! cursor-not-allowed!': Boolean(isLoading) }"
    >
      <div
        class="flex w-fit cursor-pointer items-center justify-between gap-1.5 rounded-lg border border-gray-400/15 bg-gray-200/65 px-1.75 py-1.25"
        :class="buttonClass"
      >
        <div class="flex size-6 items-center justify-center rounded-md bg-blue-400">
          <template v-if="isIconSlot">
            <slot name="icon"></slot>
          </template>
          <IconFilter v-else class="mt-0.5 size-4! text-white" filled />
        </div>
        <div class="flex grow items-center justify-between gap-1.5">
          <span class="text-[13px] font-medium text-gray-600">{{
            selected?.value != undefined ? selected?.label : props?.defaultLable
          }}</span>
          <button
            v-if="selected?.value != undefined"
            @click.stop="handleSelectDefault(close)"
            class="cursor-pointer"
          >
            <IconCross class="mt-1 size-3! text-gray-400" filled />
          </button>
        </div>
        <IconUpDown class="size-4! text-blue-400 duration-300 hover:text-blue-300" filled />
      </div>
    </PopoverButton>
    <PopoverPanel v-slot="{ close }" class="absolute top-full right-0 z-40 mt-0.75">
      <div
        class="relative min-w-36 rounded-lg border border-gray-200 bg-white py-1 shadow-[0px_0px_24px_0px_rgba(0,0,0,0.1)]"
        :class="popupClass"
      >
        <div class="mt-1.5 flex items-center justify-between px-2">
          <p class="text-xs font-medium text-gray-600">{{ props?.fieldDisplay }}</p>
          <button
            v-if="selected?.value != undefined"
            @click.stop="handleSelectDefault(close)"
            class="cursor-pointer"
          >
            <IconCross class="size-3! text-gray-500" filled />
          </button>
        </div>
        <div class="mt-1.5 h-px w-full bg-gray-100" />
        <div class="relative mt-2 flex flex-col gap-1 px-1.5 pb-1">
          <div
            class="group/page-size flex cursor-pointer items-center justify-between gap-1.5 rounded-md px-2 py-1 duration-300 hover:bg-blue-400"
            v-for="(s, i) in [{ label: 'Select default', value: undefined }, ...props.items]"
            :key="i"
            @click.stop="handleSelect(s, close)"
            :class="[{ 'bg-blue-400 text-white!': s.value == selected?.value }]"
          >
            <span
              class="text-[13px] text-gray-700 duration-300 group-hover/page-size:text-white"
              :class="[
                { 'text-white!': s.value == selected?.value },
                { 'text-gray-400! group-hover/page-size:text-white!': s.value == undefined },
              ]"
              >{{ s.label }}</span
            >
            <IconDoubleCheck v-if="s.value == selected?.value" class="size-3.5!" filled />
          </div>
        </div>
      </div>
    </PopoverPanel>
  </Popover>
</template>
