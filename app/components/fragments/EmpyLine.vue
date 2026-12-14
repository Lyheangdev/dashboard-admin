<script setup lang="ts">
import IconLineArm from '~~/public/icons/line-arm.svg';
import IconClock from '~~/public/icons/clock.svg';
import IconOfflineLine from '~~/public/icons/offline-line.svg';
</script>

<template>
  <div class="relative flex flex-col items-center justify-center gap-2.5 rounded-xl bg-gray-100/90">
    <div class="absolute top-4 right-4">
        <IconOfflineLine class="size-5! text-gray-400/50" filled/>
    </div>
    <IconLineArm class="size-20! text-gray-400/80" filled />
    <div class="flex flex-col items-center justify-center gap-3">
      <div class="flex flex-col items-center">
        <h4 class="font-semibold text-gray-500">No Active Production Lines</h4>
        <p class="text-xs text-gray-500/60">No production runs are currently scheduled.</p>
      </div>

      <div class="flex items-center gap-1">
        <IconClock class="size-4! text-gray-500" filled />
        <p class="text-xs text-gray-600">{{ getToday() }}</p>
      </div>
    </div>
  </div>
</template>
