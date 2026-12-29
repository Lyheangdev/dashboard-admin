<script setup lang="ts">
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue';

import IconLeft from '~~/public/icons/chevron-left.svg';
import IconRigth from '~~/public/icons/chevron-right.svg';
import IconUpDown from '~~/public/icons/up-down.svg';

interface Props {
  isLoading?: boolean;
  page: number;
  pageSize: number;
  total: number;
}

const props = withDefaults(defineProps<Props>(), {
  page: 1,
  pageSize: 25,
  total: 0,
  isLoading: false,
});

const pageRange = [25, 50, 75, 100, 150];

const emit = defineEmits<{
  (event: 'pageChange', page: number): void;
  (event: 'pageSizeChange', pageSize: number): void;
}>();

const page = ref<number>(props?.page);
const pageSize = ref<number>(props?.pageSize);

const handleSelectPageSize = (size: number, close: () => void) => {
  pageSize.value = size;
  //-- Prevent quick click which cause API invoke overwhelming
  emit('pageSizeChange', pageSize.value);
  close();
};

const handlePageNext = () => {
  page.value += 1;
  //-- Prevent quick click which cause API invoke overwhelming
  debounce(() => {
    emit('pageChange', page.value);
  }, 300)();
};

const handlePagePrev = () => {
  if (page.value <= 1) return;
  page.value -= 1;
  //-- Prevent quick click which cause API invoke overwhelming
  debounce(() => {
    emit('pageChange', page.value);
  }, 300)();
};

const disableNav = computed(() => {
  if (page.value <= 1) {
    return { prev: true, next: !(page.value * pageSize.value < props.total) };
  }
  return { prev: false, next: !(page.value * pageSize.value < props.total) };
});

const handleManualPageChange = () => {
  emit('pageChange', page.value);
};
</script>

<template>
  <div class="flex items-center gap-4 rounded-lg border border-gray-200/80 pr-3.5 pl-2.5">
    <div class="flex items-center gap-2">
      <div class="flex gap-1.5 text-sm">
        <span class="font-medium text-gray-700">Total</span>
        <span class="text-gray-500">{{ total }}</span>
      </div>
      <div class="h-5 w-px bg-gray-200/70" />
      <div class="flex items-center gap-1">
        <span class="text-xs text-gray-500">Prev</span>
        <button
          :disabled="disableNav.prev || isLoading"
          @click.stop="handlePagePrev"
          class="group/nav-left flex size-7 cursor-pointer items-center justify-center rounded-full transition-colors duration-300"
          :class="[
            disableNav.prev || isLoading
              ? 'cursor-not-allowed! bg-gray-100'
              : 'bg-blue-400 hover:bg-blue-400',
          ]"
        >
          <IconLeft
            class="size-3.5! transition-colors duration-300 group-hover/nav-left:text-white"
            :class="[disableNav.prev || isLoading ? 'text-gray-400/50!' : 'text-white']"
            filled
          />
        </button>
      </div>
      <div class="relative border-b border-b-gray-100 pb-0.5">
        <input
          v-model.number="page"
          type="number"
          min="1"
          class="h-4 w-8 appearance-none px-0.5 py-1.5 text-center text-[13px] font-medium ring-0 outline-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          @input="page = Math.max(1, page || 1)"
          @keyup.enter="handleManualPageChange"
        />
      </div>
      <div class="flex items-center gap-1">
        <button
          :disabled="disableNav.next || isLoading"
          @click.stop="handlePageNext"
          class="group/nav-right flex size-7 cursor-pointer items-center justify-center rounded-full transition-colors duration-300"
          :class="[
            disableNav.next || isLoading
              ? 'cursor-not-allowed! bg-gray-100'
              : 'bg-blue-400 hover:bg-blue-400',
          ]"
        >
          <IconRigth
            class="size-3.5! transition-colors duration-300 group-hover/nav-right:text-white"
            :class="[disableNav.next || isLoading ? 'text-gray-400/50!' : 'text-white']"
            filled
          />
        </button>
        <span class="text-xs text-gray-500">Next</span>
      </div>
    </div>
    <div class="h-5 w-px bg-gray-200/70" />
    <Popover class="relative">
      <PopoverButton class="border-0 ring-0 outline-0">
        <div class="flex cursor-pointer items-center gap-1.5 rounded-lg py-2">
          <span class="text-[13px] font-medium text-gray-600">Size {{ pageSize }}</span>
          <IconUpDown class="size-3.5! text-blue-400 duration-300 hover:text-blue-300" filled />
        </div>
      </PopoverButton>
      <PopoverPanel v-slot="{ close }" class="absolute top-full -right-4 z-40 mt-0.75">
        <div
          class="relative w-32 rounded-lg border border-gray-200 bg-white py-1 shadow-[0px_0px_24px_0px_rgba(0,0,0,0.1)]"
        >
          <p class="mt-1 px-2 text-xs font-medium text-gray-600">Page Size</p>
          <div class="mt-1.5 h-px w-full bg-gray-100" />
          <div class="relative mt-2 flex flex-col gap-1 px-1.5 pb-1">
            <div
              class="group/page-size flex cursor-pointer items-center gap-1.5 rounded-sm px-1.5 py-1 duration-300 hover:bg-blue-400"
              v-for="s in pageRange"
              :key="s"
              @click.stop="handleSelectPageSize(s, close)"
              :class="[{ 'bg-blue-400 text-white!': pageSize == s }]"
            >
              <span
                class="text-sm text-gray-500 duration-300 group-hover/page-size:text-white"
                :class="[{ 'text-white!': pageSize == s }]"
                >Size:</span
              >
              <span
                class="text-xs font-medium text-gray-700 duration-300 group-hover/page-size:text-white"
                :class="[{ 'text-white!': pageSize == s }]"
                >{{ s }} items</span
              >
            </div>
          </div>
        </div>
      </PopoverPanel>
    </Popover>
  </div>
</template>
