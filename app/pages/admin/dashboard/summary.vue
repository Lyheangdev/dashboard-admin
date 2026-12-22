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

const runtimeConfig = useRuntimeConfig();

const stats = useStatsStore();
const lineOutput = useLineOutputStore();
const summary = useSummaryStore();
const { onMessage } = useBroadcastChannel('default-process');
const defaultProcess = useLocalStorage('default-process', -1);

await callOnce('fetch-dashboard-stats-home', async () => {
  /**
   * @description: Fetch stats
   */
  await stats.fetchStats();
});

await callOnce('fetch-line-output-home', async () => {
  /**
   * @description: Fetch line output
   */
  await lineOutput.fetchLineOutputs();
});

await callOnce('fetch-summary-yield-home', async () => {
  /**
   * @description: Fetch summary yield
   */
  await summary.fetchSummaryYields();
});

const sortedLines = computed(() => {
  return lineOutput.lines?.sort((a, b) => (a?.line_name || '').localeCompare(b?.line_name || ''));
});

const local_stats = computed(() => {
  let runningTotal = 0;
  let stoppedTotal = 0;
  let uptimeTotal = 0;
  let downtimeTotal = 0;
  let maintenanceTotal = 0;

  (lineOutput.lines || []).forEach((x) => {
    if (`${x.line_status}` == ELINE_STATUS.RUNNING) {
      runningTotal += 1;
    } else if (`${x.line_status}` == ELINE_STATUS.DOWNTIME) {
      downtimeTotal += 1;
    } else if (`${x.line_status}` == ELINE_STATUS.MAINTENANCE) {
      maintenanceTotal += 1;
    } else if (`${x.line_status}` == ELINE_STATUS.UPTIME) {
      uptimeTotal += 1;
    } else if (`${x.line_status}` == ELINE_STATUS.STOPPED) {
      uptimeTotal += 1;
    }
  });
  return { runningTotal, stoppedTotal, uptimeTotal, downtimeTotal, maintenanceTotal };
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
              :total="stats.generalStats?.total_lines || 0"
              :href="ROUTE.$resources('/resources/line')"
            />

            <HomeStats
              label="Overall Projects"
              :total="stats.generalStats?.total_projects || 0"
              :href="ROUTE.$resources('/resources/project')"
            />

            <HomeStats
              label="Overall Customers"
              :total="stats.generalStats?.total_customers || 0"
              :href="ROUTE.$resources('/resources/customer')"
            />

            <HomeStats
              label="Overall Line Owner"
              :total="stats.generalStats?.total_line_owners || 0"
              :href="ROUTE.$resources('/resources/line-owner')"
            />

            <HomeStats
              label="Overall Workorders"
              :total="stats.generalStats?.total_workorders || 0"
              :href="ROUTE.$resources('/resources/workorder')"
            />

            <HomeStats
              label="Overall Processes"
              :total="stats.generalStats?.total_processes || 0"
              :href="ROUTE.$resources('/resources/process')"
            />
          </div>

          <div class="relative mt-6">
            <div class="flex flex-col gap-0">
              <h3 class="font-medium">Today Yield Result %</h3>
              <p class="text-xs text-gray-600">Summary earch area yield output result</p>
            </div>

            <div class="relative mt-4">
              <HomeSummaryProcessLineChart />
            </div>
          </div>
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
                  lineOutput?.activeProcess?.process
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
              <CurrentLineStats
                label="Total running"
                :total="local_stats.runningTotal"
                status="running"
              />

              <CurrentLineStats
                label="Total Maintain"
                :total="local_stats.maintenanceTotal"
                status="maintenance"
              />

              <CurrentLineStats
                label="Total Downtime"
                :total="local_stats.downtimeTotal"
                status="downtime"
              />

              <CurrentLineStats
                label="Total Ready"
                :total="local_stats.uptimeTotal"
                status="uptime"
              />

              <CurrentLineStats
                label="Total Stopped"
                :total="local_stats.stoppedTotal"
                status="stopped"
              />
            </div>
          </div>
        </section>
      </div>

      <div class="mt-3 rounded-xl border border-white bg-gray-100 p-2">
        <div class="flex items-center gap-2.5 py-2">
          <p class="text-[15px] font-medium text-gray-600">Today Production lines</p>
          <div class="h-4 w-px bg-blue-200" />
          <span class="font-semibold text-blue-400 capitalize"
            >&#40; {{ lineOutput?.activeProcess?.process }} &#41;</span
          >
        </div>
        <ClientOnly>
          <Transition name="fade" mode="out-in">
            <div
              :key="`${lineOutput.activeProcess?.process}`"
              class="relative mt-2 grid grid-cols-2 gap-3"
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
                <div class="col-span-4 grid grid-cols-2 gap-3">
                  <EmpyLine class="py-8" />
                  <EmpyLine class="py-8" />
                  <EmpyLine class="py-8" />
                  <EmpyLine class="py-8" />
                </div>
              </template>
            </div>
          </Transition>
        </ClientOnly>
      </div>
    </div>
  </PageLayoutContainer>
</template>
