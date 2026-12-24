<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import dayjs, { type Dayjs } from 'dayjs';

import IconLeft from '~~/public/icons/chevron-left.svg';
import IconRight from '~~/public/icons/chevron-right.svg';

const props = defineProps<{
  modelValue?: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

// Selected date
const finalDate = ref<Dayjs>();
const selectedDate = ref<Dayjs>(props.modelValue ? dayjs(props.modelValue) : dayjs());

// Currently displayed month
const currentMonth = ref<Dayjs>(selectedDate.value);

// Calendar days (42 cells)
const calendarDays = computed(() => {
  const start = currentMonth.value.startOf('month').startOf('week');
  return Array.from({ length: 35 }, (_, i) => start.add(i, 'day'));
});

// Navigate previous month
const previousMonth = () => {
  currentMonth.value = currentMonth.value.subtract(1, 'month');
};

// Navigate next month
const nextMonth = () => {
  currentMonth.value = currentMonth.value.add(1, 'month');
};

// Select today
const selectToday = () => {
  const today = dayjs();
  selectedDate.value = today;
  currentMonth.value = today;
};

// Select a date
const selectDate = (date: Dayjs) => {
  selectedDate.value = date;
};

// Sync external changes
watch(
  () => props.modelValue,
  (value) => {
    if (value && dayjs(value).isValid()) {
      selectedDate.value = dayjs(value);
      currentMonth.value = dayjs(value);
    }
  },
);

const open = ref(false);
const pickerRef = useTemplateRef('date-picker');
useClickOutSide(pickerRef, () => {
  open.value = false;
});

const handleToggle = () => {
  open.value = !open.value;
};

const handleSelectFinalDate = () => {
  emit('update:modelValue', selectedDate.value.format('YYYY-MM-DD'));
  finalDate.value = selectedDate.value;
  open.value = false;
};

const clearSelect = () => {
  finalDate.value = undefined;
  selectedDate.value = dayjs();
};

onMounted(() => {
  if (props?.modelValue) {
    emit('update:modelValue', selectedDate.value.format('YYYY-MM-DD'));
    finalDate.value = selectedDate.value;
  }
});

const displayDate = computed(() =>
  finalDate.value ? finalDate.value?.format('DD, MMM YYYY') : 'Select date',
);
</script>

<template>
  <div class="relative flex items-center" ref="date-picker">
    <slot :displayDate="displayDate" :onOpen="handleToggle" :onClear="clearSelect"></slot>

    <!-- Popup -->
    <Transition name="popup" mode="out-in">
      <div
        v-if="open"
        class="absolute top-full right-0 z-40! mt-0.5 w-full max-w-96 min-w-64 rounded-lg border border-gray-200/70 bg-white drop-shadow-2xl"
      >
        <div class="mt-1 flex items-center justify-between px-1.5 py-1">
          <button
            type="button"
            class="flex size-6 cursor-pointer items-center justify-center rounded-md bg-blue-400"
            @click.stop="previousMonth"
          >
            <IconLeft class="size-4! text-white" filled />
          </button>
          <div class="flex items-center space-x-1.5">
            <p class="text-sm font-semibold">{{ currentMonth.format('MMMM') }}</p>
            <p class="text-sm">{{ currentMonth.format('YYYY') }}</p>
          </div>
          <button
            type="button"
            class="flex size-6 cursor-pointer items-center justify-center rounded-md bg-blue-400"
            @click.stop="nextMonth"
          >
            <IconRight class="size-4! text-white" filled />
          </button>
        </div>
        <div class="mt-0.5 h-px w-full bg-gray-100" />
        <div class="relative mt-1 mb-1 p-1">
          <div class="grid grid-cols-7 gap-1">
            <!-- Header calendar -->
            <div
              class="flex items-center justify-center text-[13px] text-gray-600"
              v-for="day in ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']"
              :key="day"
            >
              {{ day }}
            </div>
            <!-- Calendar cell -->
            <button
              type="button"
              v-for="(date, index) in calendarDays"
              :key="index"
              class="relative cursor-pointer rounded-md py-1.5 text-[13px] duration-300 hover:bg-gray-100"
              :class="[
                {
                  'text-gray-400/80': !date.isSame(currentMonth, 'month'),
                  'bg-blue-400 text-white': date.isSame(selectedDate, 'day'),
                  'border border-blue-400': date.isSame(dayjs(), 'day'),
                },
              ]"
              @click="selectDate(date)"
            >
              {{ date.date() }}
              <div
                v-if="date.isSame(dayjs(), 'day')"
                class="absolute top-1 right-1 size-1 rounded-full bg-blue-400"
              />
            </button>
          </div>
        </div>
        <div class="mt-0.5 h-px w-full bg-gray-100" />
        <div class="flex items-center justify-between px-2.5 py-1.5">
          <button
            type="button"
            class="cursor-pointer text-xs text-blue-400"
            @click.stop="selectToday"
          >
            Today
          </button>

          <button
            type="button"
            class="cursor-pointer rounded-sm bg-blue-400 px-3 py-1 text-[10px] text-white"
            @click.stop="handleSelectFinalDate"
          >
            <span>Apply</span>
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.popup-enter-active,
.popup-leave-active {
  transition: all 200ms ease;
}

.popup-enter-from,
.popup-leave-to {
  transform: translateY(8px);
  opacity: 0;
}
</style>
