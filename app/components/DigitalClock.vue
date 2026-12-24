<script setup lang="ts">
const clock = reactive({ hours: '00', minutes: '00', seconds: '00' });
const intervalRef = shallowRef<number>(null!);

function recuringClock() {
  const date = new Date();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  clock.hours = hours;
  clock.minutes = minutes;
  clock.seconds = seconds;
}

interface Props {
  textClass?: string;
  dateClass?: string;
  separatorClass?: string;
}

defineProps<Props>();

onMounted(() => {
  recuringClock();
  intervalRef.value = window.setInterval(recuringClock, 1000);
});

onBeforeUnmount(() => {
  window.clearInterval(intervalRef.value);
});
</script>

<template>
  <ClientOnly>
    <div class="flex flex-col select-none">
      <div class="flex items-center gap-1">
        <AnimateNumber
          :value="Number.parseInt(clock.hours)"
          :trend="+1"
          class="w-7 text-center text-base leading-[100%] font-medium! text-blue-500/90! sm:text-lg"
          :enable-watch="true"
          :class="[textClass]"
        />

        <p class="text-md leading-[100%] text-gray-400" :class="[separatorClass]">&#58;</p>
        <AnimateNumber
          :value="Number.parseInt(clock.minutes)"
          :trend="+1"
          class="w-7 text-center text-base leading-[100%] font-medium! text-blue-500/90! sm:text-lg"
          :enable-watch="true"
          :class="[textClass]"
        />

        <span class="text-md flex leading-[100%] text-gray-400" :class="[separatorClass]"
          >&#58;</span
        >

        <AnimateNumber
          :value="Number.parseInt(clock.seconds)"
          :trend="+1"
          class="w-7 text-center text-base leading-[100%] font-medium! text-blue-500/90! sm:text-lg"
          :enable-watch="true"
          :class="[textClass]"
        />
      </div>
      <p class="ml-1.5 text-[11px] text-gray-500" :class="[dateClass]">{{ getToday() }}</p>
    </div>
  </ClientOnly>
</template>
