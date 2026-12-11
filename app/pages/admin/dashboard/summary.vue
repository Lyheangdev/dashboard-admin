<script setup lang="ts">
import { ELINE_STATUS } from '~/shared/utils/prod-status.enum';
import IconChevronLeft from '~~/public/icons/chevron-left.svg';
import IconChevronRight from '~~/public/icons/chevron-right.svg';

useHead({
  title: 'Dashboard',
});

definePageMeta({
  layout: 'admin',
});

const store = useStatsStore();
const linesOutputs = useLineStore();

await callOnce('stats', async () => {
  await store.fetchStats();
});

await callOnce(
  'lines-outputs',
  async () => {
    await linesOutputs.fetchLineOutputs();
  },
  { mode: 'navigation' },
);

const sortedLines = computed(() => {
  return linesOutputs.lines?.sort((a, b) => (a?.line_name || '').localeCompare(b?.line_name || ''));
});

const local_stats = computed(() => {
  let runningTotal = 0;
  let stoppedTotal = 0;
  let downtimeTotal = 0;
  let maintenanceTotal = 0;

  (linesOutputs.lines || []).forEach((x) => {
    if (`${x.line_status}` == ELINE_STATUS.RUNNING) {
      runningTotal += 1;
    } else if (`${x.line_status}` == ELINE_STATUS.DOWNTIME) {
      downtimeTotal += 1;
    } else if (`${x.line_status}` == ELINE_STATUS.MAINTENANCE) {
      maintenanceTotal += 1;
    } else if (`${x.line_status}` == ELINE_STATUS.STOPPED) {
      stoppedTotal += 1;
    }
  });
  return { runningTotal, stoppedTotal, downtimeTotal, maintenanceTotal };
});

const handleNavPrev = async () => {
  const currentIndex = linesOutputs.processes?.findIndex(
    (p) => p?.id == linesOutputs?.activeProcess?.id,
  );
  const upcommingIndex = (currentIndex || 0) - 1;
  linesOutputs.setActiveProcess(linesOutputs.processes?.at(upcommingIndex) ?? null);
  await linesOutputs.fetchLineOutputs();
};

const handleNavNext = async () => {
  const totalProcesses = (linesOutputs.processes || []).length || 0;
  const currentIndex = linesOutputs.processes?.findIndex(
    (p) => p?.id == linesOutputs?.activeProcess?.id,
  );
  const upcommingIndex = (currentIndex || 0) + 1 < totalProcesses ? (currentIndex || 0) + 1 : 0;
  linesOutputs.setActiveProcess(linesOutputs.processes?.at(upcommingIndex) ?? null);
  await linesOutputs.fetchLineOutputs();
};
</script>

<template>
  <PageLayoutContainer page-label="Dashboard" container-class="px-6">
    <div>
      <h3 class="mb-2.5 font-medium">Overview Insignt</h3>
      <div class="relative grid grid-cols-12 gap-4">
        <div class="relative col-span-8 mb-2">
          <div class="grid grid-cols-3 gap-2.5 min-[1537px]:grid-cols-4">
            <HomeStats
              label="Overall Lines"
              :total="store.generalStats?.total_lines || 0"
              :href="ROUTE.$resources('/resources/line')"
            />

            <HomeStats
              label="Overall Projects"
              :total="store.generalStats?.total_projects || 0"
              :href="ROUTE.$resources('/resources/project')"
            />

            <HomeStats
              label="Overall Customers"
              :total="store.generalStats?.total_customers || 0"
              :href="ROUTE.$resources('/resources/customer')"
            />

            <HomeStats
              label="Overall Line Owner"
              :total="store.generalStats?.total_line_owners || 0"
              :href="ROUTE.$resources('/resources/line-owner')"
            />

            <HomeStats
              label="Overall Workorders"
              :total="store.generalStats?.total_workorders || 0"
              :href="ROUTE.$resources('/resources/workorder')"
            />

            <HomeStats
              label="Overall Processes"
              :total="store.generalStats?.total_processes || 0"
              :href="ROUTE.$resources('/resources/process')"
            />
          </div>

          <div class="relative mt-6">
            <div class="flex flex-col gap-0">
              <h3 class="font-medium">All Aream Yield Result %</h3>
              <p class="text-xs text-gray-600">Summary earch area yield output result</p>
            </div>

            <div class="relative mt-4">
              <ColumnChart />
            </div>
          </div>

          <!-- <div class="relative mt-6">
            <div class="flex flex-col gap-0">
              <h3 class="font-medium">Overall Yield Report</h3>
              <p class="text-xs text-gray-600">Summary all area to answer you</p>
            </div>

            <div class="relative mt-4">
              <DonutChart />
            </div>
          </div> -->
        </div>
        <section class="col-span-4 flex flex-col gap-4">
          <!-- active user -->
          <div class="h-fit rounded-xl border border-blue-100">
            <div class="px-3 pt-3 pb-1.5">
              <h3 class="font-semibold text-gray-700">Online Line Owner</h3>
              <p class="text-xs text-gray-500">Realtime connectivity</p>
            </div>
            <div class="h-px w-full bg-blue-100" />
            <div
              class="relative flex max-h-52 scrollbar-thin scrollbar-thumb-gray-200/80 flex-col overflow-y-auto p-1.5"
            >
              <div
                class="flex items-center justify-between border-b border-b-gray-100 py-2 pr-2 pl-2.5"
              >
                <div class="flex items-center gap-2">
                  <div class="relative size-10 overflow-hidden rounded-full bg-blue-100">
                    <NuxtImg
                      src="/images/my-profile.png"
                      class="size-full object-cover"
                      alt="profile"
                      quality="60"
                    />
                  </div>
                  <div class="flex flex-col">
                    <h5 class="text-xs leading-[100%] font-semibold text-gray-700 uppercase">
                      Som Vichet
                    </h5>
                    <p class="text-[11px] text-gray-600">Asst. production manager</p>
                  </div>
                </div>
                <div class="flex items-center gap-3 rounded-xl">
                  <button class="text-xs leading-[100%] font-medium text-green-500">Active</button>
                  <div class="h-4 w-px bg-gray-200/80" />
                  <Active class="ml-1.5" />
                </div>
              </div>
              <div
                class="flex items-center justify-between border-b border-b-gray-100 py-2 pr-2 pl-2.5"
              >
                <div class="flex items-center gap-2">
                  <div class="relative size-10 overflow-hidden rounded-full bg-blue-100">
                    <NuxtImg
                      src="/images/my-profile.png"
                      class="size-full object-cover"
                      alt="profile"
                      quality="60"
                    />
                  </div>
                  <div class="flex flex-col">
                    <h5 class="text-xs leading-[100%] font-semibold text-gray-700 uppercase">
                      Moeung Chanmonica
                    </h5>
                    <p class="text-[11px] text-gray-600">IPQA Officer</p>
                  </div>
                </div>
                <div class="flex items-center gap-3 rounded-xl">
                  <button class="text-xs leading-[100%] font-medium text-green-500">Active</button>
                  <div class="h-4 w-px bg-gray-200/80" />
                  <Active class="ml-1.5" />
                </div>
              </div>
              <div class="flex items-center justify-between py-2 pr-2 pl-2.5">
                <div class="flex items-center gap-2">
                  <div class="relative size-10 overflow-hidden rounded-full bg-blue-100">
                    <NuxtImg
                      src="/images/my-profile.png"
                      class="size-full object-cover"
                      alt="profile"
                      quality="60"
                    />
                  </div>
                  <div class="flex flex-col">
                    <h5 class="text-xs leading-[100%] font-semibold text-gray-700 uppercase">
                      Kim Heng
                    </h5>
                    <p class="text-[11px] text-gray-600">Asst. QA manager</p>
                  </div>
                </div>
                <div class="flex items-center gap-3 rounded-xl">
                  <button class="text-xs leading-[100%] font-medium text-green-500">Active</button>
                  <div class="h-4 w-px bg-gray-200/80" />
                  <Active class="ml-1.5" />
                </div>
              </div>
            </div>
          </div>

          <!-- line info -->
          <div class="h-fit rounded-xl border border-blue-100">
            <div class="flex items-center justify-between px-3">
              <div class="pt-3 pb-1.5">
                <h3 class="font-semibold text-gray-700">Line Information</h3>
                <p class="text-xs text-gray-500">Realtime line monitoring</p>
              </div>

              <div class="flex items-center gap-1.5">
                <button
                  @click.stop="handleNavPrev"
                  class="bg-primary group/chevron-right duration-300f cursor-pointer rounded-full p-1.5 transition-colors hover:bg-blue-400"
                >
                  <IconChevronLeft class="size-4! group-hover/chevron-right:text-white!" filled />
                </button>
                <span class="text-xs font-medium uppercase">{{
                  linesOutputs?.activeProcess?.process
                }}</span>
                <button
                  @click.stop="handleNavNext"
                  class="bg-primary group/chevron-right cursor-pointer rounded-full p-1.5 transition-colors duration-300 hover:bg-blue-400"
                >
                  <IconChevronRight
                    class="size-4! text-gray-700 group-hover/chevron-right:text-white!"
                    filled
                  />
                </button>
              </div>
            </div>

            <div class="h-px w-full bg-blue-50" />

            <div class="relative grid grid-cols-2 gap-1.5 px-2 py-2">
              <div
                class="flex items-center justify-between rounded-lg bg-green-100 py-1.5 pr-4 pl-2"
              >
                <p class="w-fit rounded-md bg-green-500 px-2 py-1 text-[11px] text-white">
                  Total Running
                </p>
                <p class="text-center font-bold text-gray-600">
                  <span class="text-xl leading-[100%]">{{ local_stats.runningTotal }}</span>
                </p>
              </div>

              <div
                class="flex items-center justify-between rounded-lg bg-blue-100 py-1.5 pr-4 pl-2"
              >
                <p class="w-fit rounded-md bg-blue-500 px-2 py-1 text-[11px] text-white">
                  Total Stooped
                </p>
                <p class="text-center font-bold text-gray-600">
                  <span class="text-xl leading-[100%]">{{ local_stats.stoppedTotal }}</span>
                </p>
              </div>

              <div
                class="flex items-center justify-between rounded-lg bg-amber-100 py-1.5 pr-4 pl-2"
              >
                <p class="w-fit rounded-md bg-amber-500 px-2 py-1 text-[11px] text-white">
                  Total Maintain
                </p>
                <p class="text-center font-bold text-gray-600">
                  <span class="text-xl leading-[100%]">{{ local_stats.maintenanceTotal }}</span>
                </p>
              </div>

              <div class="flex items-center justify-between rounded-lg bg-red-100 py-1.5 pr-4 pl-2">
                <p class="w-fit rounded-md bg-red-500 px-2 py-1 text-[11px] text-white">
                  Total Downtime
                </p>
                <p class="text-center font-bold text-gray-600">
                  <span class="text-xl leading-[100%]">{{ local_stats.downtimeTotal }}</span>
                </p>
              </div>
            </div>

            <div class="h-px w-full bg-blue-50" />

            <div
              class="relative mt-2.5 flex max-h-96 scrollbar-thin scrollbar-thumb-gray-300 flex-col gap-3.5 overflow-y-auto p-3"
            >
              <template v-for="line in sortedLines" :key="`${line.line_id}`">
                <ClassicLine
                  :line-process-id="line?.line_id"
                  :status="`${line?.line_status}`"
                  project-name="DIGI-9890"
                  :line-name="`${line?.process_name} ${line?.line_name}`"
                />
              </template>
            </div>
          </div>
        </section>
      </div>
    </div>
  </PageLayoutContainer>
</template>
