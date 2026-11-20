<script setup lang="ts">
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue';
import IconSetting from '~~/public/icons/setting.svg';

interface Props {
  colums: Array<{ label: string; ckey: string; show: boolean }>;
}

const props = defineProps<Props>();
const colFields = ref(props.colums);

const emit = defineEmits<{
  (event: 'change', colFields: string[]): void;
}>();

watch(
  colFields,
  (cols) => {
    const shownCol = (cols || []).filter((col) => col.show);
    emit(
      'change',
      (shownCol || []).map((c) => c.ckey),
    );
  },
  { deep: true, immediate: true },
);

const handleColShow = (_: boolean, ckey: string) => {
  const lookingForCol = colFields.value.find((col) => col.ckey == ckey);
  if (lookingForCol) lookingForCol.show = !lookingForCol.show;
};
</script>

<template>
  <Popover class="relative">
    <PopoverButton class="mt-2">
      <IconSetting
        class="size-5! cursor-pointer text-blue-400 duration-300 hover:text-gray-600"
        filled
      />
    </PopoverButton>
    <PopoverPanel class="absolute top-full right-0 z-40">
      <div
        class="mt-2 w-48 rounded-md border border-gray-100 bg-white py-1 shadow-[0px_0px_24px_0px_rgba(0,0,0,0.1)]"
      >
        <div class="flex items-center gap-1.5 border-b border-b-gray-200/60 px-3 py-2.5">
          <div class="flex size-6 items-center justify-center rounded-md bg-blue-50">
            <IconSetting class="size-4! text-blue-400" filled />
          </div>
          <p class="text-sm font-semibold text-gray-500">Display Configure</p>
        </div>
        <div class="relative flex flex-col gap-3.5 px-3.5 py-4">
          <div v-for="col in colFields" :key="col.ckey" class="flex items-center gap-1.5">
            <CheckBox
              :is-checked="col.show"
              @change="(isCheck) => handleColShow(isCheck, col.ckey)"
            />
            <span class="text-sm text-gray-600">{{ col.label }}</span>
          </div>
        </div>
      </div>
    </PopoverPanel>
  </Popover>
</template>
