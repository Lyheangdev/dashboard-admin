<template>
  <div class="flex w-full flex-col">
    <div class="px-3">
      <slot name="start-position"></slot>
    </div>
    <div class="mt-2 mb-2 h-px w-full bg-gray-200/40" />
    <div class="flex items-center justify-end gap-1.5 pr-3">
      <slot name="end-position"></slot>
    </div>
  </div>
</template>
