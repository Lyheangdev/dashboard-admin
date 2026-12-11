<script setup lang="ts">
import IconLineRunning from '~~/public/icons/line_running.svg';
import IconLineUp from '~~/public/icons/chart/line_up.svg';

interface Props {
  status: string;
  yield: number;
  lineName: string;
  uph: number;
  actualOutput: number;
  projectName: string;
  or: number;
}

defineProps<Props>();
</script>

<template>
  <div
    class="relative flex w-full flex-col gap-2.5 rounded-3xl border border-black/8 bg-white px-4 pt-6 pb-4"
  >
    <div
      class="absolute top-1.5 right-1.5 mb-1! flex items-center gap-1.5 rounded-tr-2xl bg-linear-to-r from-transparent to-green-600/15 px-4 py-1 text-sm text-green-500"
    >
      <div>
        <IconLineRunning class="size-5! animate-spin" filled />
      </div>
      <span class="font-semibold">{{ status }}</span>
    </div>

    <div class="mt-1.5 flex items-center gap-4">
      <div
        class="bg-primary flex size-28 items-center justify-center rounded-full border border-green-500/20"
      >
        <CircleProgressBar :percent="yield" :size="95" color="text-green-500" font-size="18px" />
      </div>
      <div class="flex flex-col gap-2.5">
        <p class="text-sm text-black/30">
          <span class="font-bold text-green-700">PROD. </span>
          {{ lineName }}
        </p>
        <div
          class="flex items-center justify-between gap-2 px-1 text-2xl leading-[120%] font-bold text-gray-800"
        >
          <div class="relative flex gap-2">
            <div class="flex items-center gap-1.5">
              <AnimateNumber :value="actualOutput" class="font-extralight! text-gray-500!" />
              <span class="text-lg text-gray-300">/</span>
              <span>{{ formatNumber(uph) }}</span>
            </div>
          </div>
          <IconLineUp class="size-4! animate-pulse text-green-500!" filled />
        </div>
        <div
          class="flex grow items-center gap-2 rounded-md bg-green-600/10 px-2 py-1.5 text-[10px] leading-[100%] text-gray-500"
        >
          <span class="rounded-sm bg-green-500 px-1.5 py-1 font-bold text-white">PRJ</span
          ><span>{{ projectName }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
