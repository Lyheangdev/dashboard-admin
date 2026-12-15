<script setup lang="ts">
import IconProductionLine from '~~/public/icons/production-line.svg';

interface Props {
  label?: string;
  total: number;
  status: 'running' | 'uptime' | 'maintenance' | 'downtime' | 'stopped';
}

withDefaults(defineProps<Props>(), {
  status: 'running',
});
</script>

<template>
  <div
    class="flex flex-col gap-1 rounded-lg py-2 pr-2 pl-2"
    :class="[
      {
        'bg-green-100': status == 'running',
        'bg-red-100/60': status == 'downtime',
        'bg-blue-100/60': status == 'uptime',
        'bg-amber-100/60': status == 'maintenance',
        'bg-gray-100/60': status == 'stopped',
      },
    ]"
  >
    <div class="flex items-center justify-between">
      <div class="flex flex-col gap-1">
        <p
          class="line-clamp-1 w-fit rounded-md px-2 py-1 text-xs font-medium"
          :class="[
            {
              'text-green-500': status == 'running',
              'text-red-500': status == 'downtime',
              'text-blue-500': status == 'uptime',
              'text-amber-500': status == 'maintenance',
              'text-gray-500': status == 'stopped',
            },
          ]"
        >
          {{ label || 'Default' }}
        </p>
        <p class="ml-2 text-start font-medium text-gray-700">
          <span class="text-[22px] leading-[100%]">{{ Number(total || 0).toFixed(1) }}</span>
        </p>
      </div>
      <IconProductionLine
        class="size-10!"
        :class="[
          {
            'text-green-600': status == 'running',
            'text-red-500': status == 'downtime',
            'text-blue-500': status == 'uptime',
            'text-amber-600': status == 'maintenance',
            'text-gray-600': status == 'stopped',
          },
        ]"
        filled
      />
    </div>
    <button
      class="w-full cursor-pointer rounded-md py-1.5 text-xs"
      @click.stop="$router.push(ROUTE.DASHBOARD)"
      :class="[
        {
          'bg-linear-to-r from-green-500 to-green-400': status == 'running',
          'bg-linear-to-r from-red-500 to-red-400': status == 'downtime',
          'bg-linear-to-r from-blue-500 to-blue-400': status == 'uptime',
          'bg-linear-to-r from-amber-500 to-amber-400': status == 'maintenance',
          'bg-linear-to-r from-gray-500 to-gray-400': status == 'stopped',
        },
      ]"
    >
      <span class="text-white">View List</span>
    </button>
  </div>
</template>
