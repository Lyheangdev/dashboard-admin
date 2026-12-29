<script setup lang="ts">
import IconClock from '~~/public/icons/clock.svg';
import IconHistory from '~~/public/icons/history.svg';
import IconClose from '~~/public/icons/close.svg';

const accesshistory = [
  {
    time: '2026-09-24 10:30:34',
    user: 'superadmin@sviaec.com',
  },
  {
    time: '2026-09-24 13:30:34',
    user: 'vichetsome@sviaec.com',
  },
  {
    time: '2026-09-25 08:30:34',
    user: 'chanmonica@sviaec.com',
  },
];

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{
  (e: 'clickToggle'): void;
}>();
</script>

<template>
  <Transition name="slide-right" mode="out-in">
    <div
      v-if="open"
      class="fixed top-0 right-0 bottom-0 z-50 h-screen max-h-screen max-w-58 min-w-58 border-l border-gray-300/80 bg-white py-3.5 shadow-[-2px_0px_30px_0px_rgba(0,0,0,0.1)]"
    >
      <div class="pb-2.5">
        <div class="relative flex items-center gap-2 px-3">
          <div class="flex size-8 items-center justify-center rounded-lg bg-blue-400/15">
            <IconHistory class="size-5.5! text-blue-400" filled />
          </div>

          <div>
            <h4 class="text-[15px] font-semibold text-gray-700">System History</h4>
            <p class="text-[11px] text-gray-500">Last 10 user accesses</p>
          </div>

          <button
            @click.stop="$emit('clickToggle')"
            class="absolute top-1.5 right-2.5 cursor-pointer"
          >
            <IconClose class="size-6! text-blue-400" filled />
          </button>
        </div>

        <div class="my-2 h-px w-full bg-gray-200" />

        <div class="mt-1.5 flex flex-col gap-3 px-2">
          <div
            v-for="(history, i) in accesshistory"
            :key="history.user"
            class="relative flex flex-col py-1.5 pr-2 pl-10"
          >
            <div
              class="absolute top-1.5 left-2 flex size-5 items-center justify-center rounded-md bg-blue-500 bg-linear-to-br to-blue-400"
            >
              <!-- <div class="z-10 size-2 rounded-full bg-white" /> -->
              <IconClock class="z-20 m-0.5 size-3.5! text-white" filled />
              <div
                v-if="i != accesshistory.length - 1"
                class="absolute top-1/2 z-0 h-18 w-px border-r border-dashed border-r-gray-300/80 text-gray-700"
              />
            </div>
            <div class="flex flex-col gap-0.5">
              <p class="text-[10px] text-gray-500">{{ history.time }}</p>
              <p class="text-xs text-gray-700">{{ history.user }}</p>
              <p
                class="mt-1 w-fit rounded-sm bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-400"
              >
                Production Supervisor
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.slide-right-enter-active {
  transition: all 300ms ease;
}
.slide-right-leave-active {
  transition: all 300ms ease;
}

.slide-right-enter-from,
.slide-right-leave-to {
  opacity: 0;
  transform: translateX(100px);
}
</style>
