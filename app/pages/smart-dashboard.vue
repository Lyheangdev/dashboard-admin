<script setup lang="ts">
import IconLogo from '~~/public/icons/logo.svg';
import IconChevronLeft from '~~/public/icons/chevron-left.svg';
import IconChevronRight from '~~/public/icons/chevron-right.svg';
import IconProductity from '~~/public/icons/productivity.svg';
import IconProject from '~~/public/icons/project.svg';
import IconUsers from '~~/public/icons/users.svg';
import IconProcess from '~~/public/icons/process.svg';
import IconLineOwner from '~~/public/icons/line-owner.svg';
import IconLine from '~~/public/icons/production-line.svg';

import IconWorkShift from '~~/public/icons/work-shift.svg';
import IconCalendar from '~~/public/icons/calendar.svg';

import { shiftOptions } from '~/shared/utils/shift-helper';
import { useLineOutputStore } from '~/stores/useLineOutputStore';
import { ClassicLine, SummaryYieldChart } from '#components';
import StyleStats from '~/components/stats/StyleStats.vue';
import { ESHIFT } from '~/shared/utils/shift.enum';

useHead({
  title: 'Realtime',
});

const runtimeConfig = useRuntimeConfig();

const stats = useStatsStore();
const lineOutput = useLineOutputStore();
const summary = useSummaryStore();
const { onMessage } = useBroadcastChannel('default-process');
const defaultProcess = useLocalStorage('default-process', -1);

await callOnce('fetch-dashboard-stats', async () => {
  /**
   * @description: Fetch stats
   */
  await stats.fetchStats();
});

await callOnce('fetch-line-output', async () => {
  /**
   * @description: Fetch line output
   */
  await lineOutput.fetchLineOutputs();
});

await callOnce('fetch-summary-yield', async () => {
  /**
   * @description: Fetch summary yield
   */
  await summary.fetchSummaryYields();
});

const sortedLines = computed(() => {
  return lineOutput.lines?.sort((a, b) => (a?.line_name || '').localeCompare(b?.line_name || ''));
});

const handleNavPrev = async () => {
  const currentIndex = lineOutput.processes?.findIndex(
    (p) => p?.id == lineOutput?.activeProcess?.id,
  );
  const upcommingIndex = (currentIndex || 0) - 1;
  lineOutput.setActiveProcess(lineOutput.processes?.at(upcommingIndex) ?? null);
  await lineOutput.fetchLineOutputs();
};

const handleNavNext = async () => {
  const totalProcesses = (lineOutput.processes || []).length || 0;
  const currentIndex = lineOutput.processes?.findIndex(
    (p) => p?.id == lineOutput?.activeProcess?.id,
  );
  const upcommingIndex = (currentIndex || 0) + 1 < totalProcesses ? (currentIndex || 0) + 1 : 0;
  lineOutput.setActiveProcess(lineOutput.processes?.at(upcommingIndex) ?? null);
  await lineOutput.fetchLineOutputs();
};

// --- Autoslide
let autoSlideInterval: ReturnType<typeof setInterval> | undefined = undefined;
const animationInterval = Number(runtimeConfig.public.slide_interval || 30) * 1000; //--- run every time defined

const scheduleIntervalAnimation = () => {
  if (typeof window === 'undefined') return;
  autoSlideInterval = window.setInterval(() => {
    handleNavNext();
  }, animationInterval);
};

onMounted(() => {
  /**
   * @description: This initialize the active process, -1 mean no default fixed process to stick on the screen
   */
  if (defaultProcess.value && defaultProcess.value == -1) {
    scheduleIntervalAnimation();
  } else {
    (async () => {
      const process_id = defaultProcess.value;
      const activeProcess = (lineOutput.processes || []).find((p) => p?.id == process_id) ?? null;
      lineOutput.setActiveProcess(activeProcess);
      await lineOutput.fetchLineOutputs();
    })();
  }

  /**
   * @description: This run only run message get send by others component, event publish from Dashboard setting
   */
  onMessage(async (data) => {
    if (data != -1) {
      window.clearInterval(autoSlideInterval);
    } else if (data == -1) {
      await lineOutput.fetchLineOutputs();
      scheduleIntervalAnimation();
    }
  });
});

onBeforeUnmount(() => {
  window.clearInterval(autoSlideInterval);
});

const filterDate = ref<string | undefined>(undefined);
const filterShift = ref<number | undefined>(undefined);

const handlerFilterShift = async (shift: string) => {
  filterShift.value = !shift ? undefined : parseInt(shift);

  const fDate = !filterDate.value ? getIsoDate() : filterDate.value;
  const fShift = !filterShift.value ? parseInt(ESHIFT.DAY_SHIFT) : filterShift.value;

  await lineOutput.fetchLineOutputs(fDate, fShift);
};

const handleFilterDate = async (value: string | undefined) => {
  filterDate.value = !value ? undefined : value;

  const fShift = !filterShift.value ? getSystemDetermineShift() : filterShift.value;
  const fDate = !filterDate.value ? getIsoDate() : filterDate.value;

  await lineOutput.fetchLineOutputs(fDate, fShift);
};
</script>

<template>
  <div class="relative h-screen w-screen scrollbar-thin overflow-y-auto bg-gray-200">
    <!-- Header -->
    <div
      class="flex items-center justify-between border-b border-b-gray-300 bg-white bg-linear-180 px-4 py-2.5"
    >
      <div class="flex items-center gap-2.5">
        <div class="flex items-center gap-4 pt-2 pb-1">
          <IconLogo class="mb-2! h-10.25! w-12.25!" filled />
          <div class="flex flex-col gap-0.5">
            <h2 class="text-lg leading-[100%] font-bold uppercase">Prod. Smart Dashboard</h2>
            <p class="text-sm leading-[150%] text-black/50">Prod. performance monitoring</p>
          </div>
        </div>
        <div class="h-6 w-px bg-gray-300/70" />
        <DigitalClock />
      </div>

      <div class="flex items-center justify-between gap-1.5">
        <button
          @click.stop="handleNavPrev"
          class="group/chevron-right duration-300f cursor-pointer rounded-full bg-gray-200/70 p-2 transition-colors hover:bg-blue-400"
        >
          <IconChevronLeft class="size-4! group-hover/chevron-right:text-white!" filled />
        </button>
        <span class="line-clamp-1 min-w-34 text-center text-sm font-semibold uppercase">{{
          lineOutput?.activeProcess?.process
        }}</span>
        <button
          @click.stop="handleNavNext"
          class="group/chevron-right cursor-pointer rounded-full bg-gray-200/70 p-2 transition-colors duration-300 hover:bg-blue-400"
        >
          <IconChevronRight
            class="size-4! text-gray-700 group-hover/chevron-right:text-white!"
            filled
          />
        </button>
      </div>

      <div class="flex items-center gap-2">
        <div class="flex items-center gap-2.5 rounded-lg bg-gray-200/70 px-3 py-2">
          <div class="flex size-2.5 items-center justify-center rounded-full bg-green-500">
            <div class="size-2.5 animate-ping rounded-full bg-green-400" />
          </div>
          <span class="text-xs">Connected <span class="font-bold">SSE</span> </span>
        </div>
        <div class="h-4 w-px bg-gray-300/70" />
        <Filter
          :is-loading="false"
          field-display="Shift"
          default-lable="Filter Shift"
          :items="shiftOptions"
          @select="handlerFilterShift"
        >
          <template #icon>
            <IconWorkShift class="size-4! text-white" filled />
          </template>
        </Filter>

        <FilterDate
          :model-value="filterDate"
          @update:model-value="handleFilterDate"
          placeholder="Filter Date"
        >
          <template #icon>
            <IconCalendar class="size-4! text-white" filled />
          </template>
        </FilterDate>
        <div class="h-4 w-px bg-gray-300/70" />
        <DashboardSetting />
      </div>
    </div>

    <!-- General stats -->
    <div class="relative mt-2 grid grid-cols-16 gap-2 px-2">
      <div
        class="col-span-5 flex flex-col gap-2 rounded-2xl border border-gray-300 bg-white p-2 drop-shadow-xl"
      >
        <div class="flex items-center gap-2.5 p-2">
          <p class="text-[15px] font-medium text-gray-600">Summary Overview</p>
          <div class="h-4 w-0.5 rounded-full bg-blue-400" />
          <span class="font-semibold text-blue-400 capitalize">General</span>
        </div>
        <div class="relative grid grid-cols-2 gap-2">
          <StyleStats
            label="Workorders"
            :value="`${stats?.generalStats?.total_workorders?.toFixed(1)}`"
            tag="Daily productivity"
          >
            <IconProductity class="z-20 size-11! text-blue-400" filled />
          </StyleStats>

          <StyleStats
            label="Lines"
            :value="`${stats?.generalStats?.total_lines?.toFixed(1)}`"
            tag="Production Line"
          >
            <IconLine class="z-20 size-12! text-blue-400" filled />
          </StyleStats>

          <StyleStats
            label="Projects"
            :value="`${stats?.generalStats?.total_projects?.toFixed(1)}`"
            tag="Production Planning"
          >
            <IconProject class="z-20 size-11! text-blue-400" filled />
          </StyleStats>

          <StyleStats
            label="Customers"
            :value="`${stats?.generalStats?.total_customers?.toFixed(1)}`"
            tag="Product owners"
          >
            <IconUsers class="z-20 size-11! text-blue-400" filled />
          </StyleStats>

          <StyleStats
            label="Processes"
            :value="`${stats?.generalStats?.total_processes?.toFixed(1)}`"
            tag="Production Procedure"
          >
            <IconProcess class="z-20 size-11! text-blue-400" filled />
          </StyleStats>

          <StyleStats
            label="Line Owners"
            :value="`${stats?.generalStats?.total_line_owners?.toFixed(1)}`"
            tag="Production controller"
          >
            <IconLineOwner class="z-20 size-12! text-blue-400" filled />
          </StyleStats>
        </div>
      </div>

      <div
        class="col-span-7 flex flex-col gap-2 rounded-2xl border border-gray-300 bg-white p-2 drop-shadow-xl"
      >
        <div class="ml-2 flex items-center gap-2.5 p-2">
          <p class="text-[15px] font-medium text-gray-600">Today Output Yield</p>
          <div class="h-4 w-0.5 rounded-full bg-blue-400" />
          <span class="font-semibold text-blue-400 capitalize">{{
            lineOutput?.activeProcess?.process
          }}</span>
        </div>
        <div class="relative px-3 pt-1">
          <SummaryYieldChart />
        </div>
      </div>

      <div
        class="col-span-4 flex flex-col gap-2 rounded-2xl border border-gray-300 bg-white drop-shadow-xl"
      >
        <div class="ml-2 flex items-center gap-2.5 p-2">
          <p class="text-[15px] font-medium text-gray-600">Today Line Report</p>
          <div class="h-4 w-0.5 rounded-full bg-blue-400" />
          <span class="font-semibold text-blue-400 capitalize">{{
            lineOutput?.activeProcess?.process
          }}</span>
        </div>
        <div class="relative">
          <SummaryProcessLineChart />
        </div>
      </div>
    </div>

    <div class="mx-2 mt-2 rounded-2xl border border-gray-300 bg-white p-2 drop-shadow-xl">
      <div class="flex items-center gap-2.5 p-2">
        <p class="text-[15px] font-medium text-gray-600">Today Production lines</p>
        <div class="h-4 w-0.5 rounded-full bg-blue-400" />
        <span class="font-semibold text-blue-400 capitalize">{{
          lineOutput?.activeProcess?.process
        }}</span>
      </div>
      <ClientOnly>
        <Transition name="fade" mode="out-in">
          <div
            :key="`${lineOutput.activeProcess?.process}`"
            class="relative mt-2 grid grid-cols-4 gap-3"
          >
            <template v-if="!!sortedLines?.length">
              <ClassicLine
                v-for="line in sortedLines"
                :key="`${line.line_id}`"
                :line-process-id="line?.line_id"
                :status="`${line?.line_status}`"
                :line-name="`${line?.process_name} ${line?.line_name}`"
              />
            </template>
            <template v-else>
              <div class="col-span-4 grid grid-cols-4 gap-3">
                <EmpyLine class="py-16" />
                <EmpyLine class="py-16" />
                <EmpyLine class="py-16" />
                <EmpyLine class="py-16" />
              </div>
            </template>
          </div>
        </Transition>
      </ClientOnly>
    </div>
  </div>
</template>
