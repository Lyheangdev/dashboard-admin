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

onMounted(() => {
  recuringClock();
  intervalRef.value = window.setInterval(recuringClock, 1000);
});

onBeforeUnmount(() => {
  window.clearInterval(intervalRef.value);
});
</script>

<template>
  <div class="flex flex-col select-none">
    <div class="ml-2 flex items-center gap-1.5">
      <p class="font-extralight text-gray-700">
        {{ getToday() }}
      </p>
    </div>
    <div class="flex items-center gap-3">
      <AnimateNumber
        :value="Number.parseInt(clock.hours)"
        :trend="+1"
        class="w-14 text-center text-[42px] leading-[100%]! font-semibold! text-blue-400!"
        :enable-watch="true"
      />

      <p class="text-xl leading-[100%] text-gray-400">&#58;</p>

      <AnimateNumber
        :value="Number.parseInt(clock.minutes)"
        :trend="+1"
        class="w-14 text-center text-[42px] leading-[100%]! font-semibold! text-blue-400!"
        :enable-watch="true"
      />

      <span class="flex text-xl leading-[100%] text-gray-400">&#58;</span>

      <AnimateNumber
        :value="Number.parseInt(clock.seconds)"
        :trend="+1"
        class="w-14 text-center text-[42px] leading-[100%]! font-semibold! text-blue-400!"
        :enable-watch="true"
      />
    </div>
  </div>
</template>
