<script setup lang="ts">
import IconRunning from '~~/public/icons/recycle.svg';
import IconLine from '~~/public/icons/line.svg';
import IconClock from '~~/public/icons/clock.svg';
import IconUptime from '~~/public/icons/uptime.svg';
import { getLineStatus } from '~/shared/utils/prod-status-helper';
import { ELINE_STATUS } from '~/shared/utils/prod-status.enum';

import IconClose from '~~/public/icons/machine-close.svg';
import IconMaintenanceClock from '~~/public/icons/maintenance-clock.svg';
import IconDowntime from '~~/public/icons/downtime.svg';
import { useLineStore } from '~/stores/useLineOutputStore';

interface Props {
  lineProcessId: number | null;
  lineName: string;
  status: string;
}

const props = defineProps<Props>();
const linesOutput = useLineStore();

const colors = computed(() => {
  switch (props.status) {
    case ELINE_STATUS.RUNNING:
      return 'text-green-500';
    case ELINE_STATUS.DOWNTIME:
      return 'text-red-500';
    case ELINE_STATUS.MAINTENANCE:
      return 'text-amber-500';
    case ELINE_STATUS.STOPPED:
      return 'text-gray-500';
    default:
    case ELINE_STATUS.UPTIME:
      return 'text-blue-500';
  }
});

const getIcon = (status: string) => {
  switch (status) {
    case ELINE_STATUS.RUNNING:
      return IconRunning;
    case ELINE_STATUS.DOWNTIME:
      return IconDowntime;
    case ELINE_STATUS.MAINTENANCE:
      return IconMaintenanceClock;
    case ELINE_STATUS.STOPPED:
      return IconClose;
    default:
    case ELINE_STATUS.UPTIME:
      return IconUptime;
  }
};

const output = computed(() => {
  return linesOutput.outputs?.get(`${props?.lineProcessId}`);
});
</script>

<template>
  <div
    class="relative rounded-xl border bg-white pb-4"
    :class="[
      {
        'border-green-400': status == ELINE_STATUS.RUNNING,
        'border-amber-500': status == ELINE_STATUS.MAINTENANCE,
        'border-red-500': status == ELINE_STATUS.DOWNTIME,
        'border-blue-500': status == ELINE_STATUS.UPTIME,
        'border-gray-500': status == ELINE_STATUS.STOPPED,
      },
    ]"
  >
    <div class="flex items-center justify-between px-2 pt-3 pb-2">
      <div class="flex items-center gap-1.5 text-sm">
        <MiniCircleProgressBar
          :percent="parseFloat(output?.output_yield as never) || 0"
          :size="24"
          :color="colors"
        >
          <div
            class="absolute top-1/2 left-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full outline outline-offset-2"
            :class="[
              {
                'bg-green-500 outline-green-300': status == ELINE_STATUS.RUNNING,
                'bg-amber-500 outline-amber-300': status == ELINE_STATUS.MAINTENANCE,
                'bg-red-500 outline-red-300': status == ELINE_STATUS.DOWNTIME,
                'bg-blue-500 outline-blue-300': status == ELINE_STATUS.UPTIME,
                'bg-gray-500 outline-gray-300': status == ELINE_STATUS.STOPPED,
              },
            ]"
          />
        </MiniCircleProgressBar>
        <p class="text-base font-medium text-gray-600">
          {{ output ? output?.output_yield : Number(0).toFixed(1) }}%
        </p>
      </div>
      <div class="flex items-center gap-2">
        <div class="flex items-center gap-1 text-sm">
          <p class="font-semibold">UPH</p>
          <p>{{ output ? output?.joborder?.qty : 0 }}</p>
        </div>
        <div class="h-3 w-px bg-gray-300/80" />
        <div class="flex items-center gap-1 text-sm">
          <p class="font-semibold">OR</p>
          <p>
            {{ output ? Number(output?.operation_ratio || 0).toFixed(1) : Number(0).toFixed(1) }}%
          </p>
        </div>
      </div>
    </div>

    <div class="h-px w-full bg-gray-100" />

    <div class="mt-1 flex items-center justify-between px-2 pt-2 pb-3">
      <div class="flex items-center gap-1.5">
        <p
          class="rounded-sm px-1.5 py-0.5 text-xs font-medium text-white"
          :class="[
            {
              'bg-green-500': status == ELINE_STATUS.RUNNING,
              'bg-amber-500': status == ELINE_STATUS.MAINTENANCE,
              'bg-red-500': status == ELINE_STATUS.DOWNTIME,
              'bg-blue-500': status == ELINE_STATUS.UPTIME,
              'bg-gray-500': status == ELINE_STATUS.STOPPED,
            },
          ]"
        >
          PJO:
        </p>
        <p class="text-xs">{{ output ? output?.project?.name : 'N/A' }}</p>
      </div>
      <div class="flex items-center gap-1.5">
        <p
          class="rounded-sm px-1.5 py-0.5 text-xs font-medium text-white"
          :class="[
            {
              'bg-green-500': status == ELINE_STATUS.RUNNING,
              'bg-amber-500': status == ELINE_STATUS.MAINTENANCE,
              'bg-red-500': status == ELINE_STATUS.DOWNTIME,
              'bg-blue-500': status == ELINE_STATUS.UPTIME,
              'bg-gray-500': status == ELINE_STATUS.STOPPED,
            },
          ]"
        >
          WO:
        </p>
        <p class="text-xs">{{ output ? output?.workorder?.code : 'N/A' }}</p>
      </div>
    </div>

    <div class="relative px-2">
      <div
        class="relative rounded-xl bg-linear-to-r px-2 py-2"
        :class="[
          {
            'from-green-500 to-green-100': status == ELINE_STATUS.RUNNING,
            'from-amber-500 to-amber-100': status == ELINE_STATUS.MAINTENANCE,
            'from-red-500 to-red-100': status == ELINE_STATUS.DOWNTIME,
            'from-blue-500 to-blue-100': status == ELINE_STATUS.UPTIME,
            'from-gray-500 to-gray-100': status == ELINE_STATUS.STOPPED,
          },
        ]"
      >
        <div class="flex items-center gap-1.5">
          <div class="relative rounded-lg bg-white/20 p-2">
            <IconLine class="size-6! text-gray-100" filled />
          </div>
          <div>
            <p class="text-sm font-bold text-white">{{ lineName }}</p>
            <p class="text-[11px] text-gray-50">
              <span class="font-bold">Run JO: </span>{{ output ? output?.joborder?.qty : 'N/A' }}
            </p>
          </div>
        </div>
        <div
          class="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1.5 rounded-lg bg-white px-2 py-1"
        >
          <component
            :is="getIcon(status)"
            filled
            class="size-4!"
            :class="[
              {
                'animate-spin text-green-500': status == ELINE_STATUS.RUNNING,
                'text-amber-500': status == ELINE_STATUS.MAINTENANCE,
                'text-red-500': status == ELINE_STATUS.DOWNTIME,
                'text-blue-500': status == ELINE_STATUS.UPTIME,
                'text-gray-500': status == ELINE_STATUS.STOPPED,
              },
            ]"
          />

          <span
            class="text-xs font-medium"
            :class="[
              {
                'text-green-500': status == ELINE_STATUS.RUNNING,
                'text-amber-500': status == ELINE_STATUS.MAINTENANCE,
                'text-red-500': status == ELINE_STATUS.DOWNTIME,
                'text-blue-500': status == ELINE_STATUS.UPTIME,
                'text-gray-500': status == ELINE_STATUS.STOPPED,
              },
            ]"
            >{{ getLineStatus(status) }}</span
          >
        </div>
      </div>

      <div
        class="mx-auto flex w-[90%] items-center justify-between rounded-b-lg px-2 py-1.5"
        :class="[
          {
            'bg-green-100': status == ELINE_STATUS.RUNNING,
            'bg-amber-100': status == ELINE_STATUS.MAINTENANCE,
            'bg-red-100': status == ELINE_STATUS.DOWNTIME,
            'bg-blue-100': status == ELINE_STATUS.UPTIME,
            'bg-gray-100': status == ELINE_STATUS.STOPPED,
          },
        ]"
      >
        <div class="flex items-center gap-1.5">
          <div
            class="flex size-5.5 items-center justify-center rounded-full"
            :class="[
              {
                'bg-green-500': status == ELINE_STATUS.RUNNING,
                'bg-amber-500': status == ELINE_STATUS.MAINTENANCE,
                'bg-red-500': status == ELINE_STATUS.DOWNTIME,
                'bg-blue-500': status == ELINE_STATUS.UPTIME,
                'bg-gray-500': status == ELINE_STATUS.STOPPED,
              },
            ]"
          >
            <IconClock class="mt-0.5 size-4! shrink-0 leading-[100%] text-white" filled />
          </div>
          <span class="text-[11px] font-semibold text-gray-700">Last updated</span>
        </div>
        <p class="text-[11px] text-gray-700">
          {{ output ? formatUtc(output?.created_at || '', 'technical') : 'N/A' }}
        </p>
      </div>
    </div>
  </div>
</template>
