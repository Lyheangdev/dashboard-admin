<script setup lang="ts">
const { isLoading, progress } = useLoadingIndicator();
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="isLoading"
        class="fixed inset-0 z-50 flex flex-col items-center justify-center gap-12 bg-white/30 backdrop-blur-sm"
      >
        <Loader />
        <div class="flex flex-col items-center justify-center gap-1">
          <h4 class="animate-pulse font-medium text-gray-700">Wait for loading...</h4>
          <p class="text-[13px] text-gray-400">This cause by backend side slow response.</p>
          <p class="text-xs font-medium text-blue-400">{{ progress.toFixed(2) }}%</p>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
