<script setup lang="ts">
import IconFilter from '~~/public/icons/filter-animate.svg';
import IconUpDown from '~~/public/icons/up-down.svg';
import IconCross from '~~/public/icons/x-close.svg';

defineProps<{
  isLoading?: boolean;
  placeholder?: string;
  buttonClass?: string;
}>();

const model = defineModel<string | undefined>();

const handleClearFilterDate = () => {
  model.value = undefined;
};

const slot = useSlots();
const isIconSlot = !!slot?.icon;
</script>

<template>
  <DatePicker v-model="model">
    <template #default="{ displayDate, onOpen, onClear }">
      <div
        role="button"
        @click.stop="onOpen"
        class="flex w-fit cursor-pointer items-center justify-between gap-1.5 rounded-lg border border-gray-400/15 bg-gray-200/65 px-1.75 py-1.25"
        :class="[{ 'pointer-events-none! cursor-not-allowed!': Boolean(isLoading) }, buttonClass]"
      >
        <div class="flex size-6 items-center justify-center rounded-md bg-blue-400">
          <template v-if="isIconSlot">
            <slot name="icon"></slot>
          </template>
          <IconFilter v-else class="mt-0.5 size-4! text-white" filled />
        </div>
        <div class="flex grow items-center justify-between gap-1.5">
          <span class="text-[13px] font-medium text-gray-600">{{
            displayDate == 'Select date' ? placeholder : displayDate
          }}</span>
          <button
            v-if="!!model"
            @click.stop="
              () => {
                onClear();
                handleClearFilterDate();
              }
            "
            class="cursor-pointer"
          >
            <IconCross class="mt-1 size-3! text-gray-400" filled />
          </button>
        </div>
        <IconUpDown class="size-4! text-blue-400 duration-300 hover:text-blue-300" filled />
      </div> </template
  ></DatePicker>
</template>
