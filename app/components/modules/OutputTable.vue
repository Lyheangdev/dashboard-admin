<script setup lang="ts">
import type { IGeneralConfig, IOutput } from '~/shared/types/api.interface';

import IconPlus from '~~/public/icons/plus.svg';
import IconTag from '~~/public/icons/tag.svg';
import IconClock from '~~/public/icons/clock.svg';

import { checkExactOnePermissionExist } from '~/shared/utils/authorities-helper';
import { EPermission } from '~/shared/utils/authorities.enum';
import { getProdStatus, prodStatusOptions } from '~/shared/utils/prod-status-helper';

const columnFields = defineColumnFields([
  'id',
  'process_name',
  'workorder',
  'joborder',
  'project',
  'line',
  'status',
  'shift',
  'cycle_time',
  'operation_ratio',
  'output_yield',
  'output_actual',
  'downtime_minutes',
  'defect_qty',
  'publish_date',
  'start_datetime',
  'end_datetime',
  'last_updated',
  'created_at',
  'remark',
]);

const columnsDisplay = buildColumnsDisplay([...columnFields], { exclude_fields: [''] });
const displayFields = ref<string[]>([...columnFields]);

const {
  isLoading,
  isModalOpen,
  deleteOption,
  recordId,
  recordIds,
  page,
  pageSize,
  searchKeyword,
  updateLoading,
  updateSearchKeyword,
  updateModal,
  updateRecordId,
  updateRecordIds,
  updateDeleteOption,
} = useListQueryCommonState();

const shift = ref<number | undefined>();
const status = ref<number | undefined>();
const project_id = ref<number>();
const process_id = ref<number>();
const line_id = ref<number>();
const publish_date = ref<string>();

const loaded = ref(false);

const auth = useAuthStore();

const { $url } = useApiUrlBuilder();

// --- Load config
const { data: config } = await useCustomFetch<IApiSingleResponse<IGeneralConfig>>(
  '/admin/config/output',
  { key: 'config' },
);

const allConfigs = computed(() => {
  const response = toValue(config)?.data;

  const projects = (response?.projects || [])?.map((x) => ({
    label: x?.name || '',
    value: x?.id,
  }));

  const processes = (response?.processes || [])?.map((x) => ({
    label: x?.process || '',
    value: x?.id,
  }));
  const workorders = (response?.workorders || [])?.map((x) => ({
    label: x?.code || '',
    value: x?.id,
  }));
  const locations = (response?.locations || [])?.map((x) => ({
    label: x?.location || '',
    value: x?.id,
  }));
  const line_processes = (response?.line_processes || [])?.map((x) => ({
    label: `${x?.process_name} ${x?.line_name}`,
    value: x?.line_id,
  }));

  const defection_infos = (response?.defection_infos || [])?.map((x) => ({
    label: x?.mode || '',
    value: x?.id,
  }));

  const downtiime_infos = (response?.downtime_infos || [])?.map((x) => ({
    label: x?.code || '',
    value: x?.id,
  }));

  return {
    projects,
    processes,
    workorders,
    locations,
    line_processes,
    defection_infos,
    downtiime_infos,
  };
});

/**
 *@description: Fetch all users [SSR] fetching by default
 */
const fetchDynamicKey = computed(() => {
  return `output-${page.value}-${pageSize.value}-${searchKeyword.value}-${shift.value}-${process_id.value}-${project_id.value}-${line_id.value}-${publish_date.value}-${status.value}`;
});

const {
  data: outputs,
  status: fetchingStatus,
  refresh,
} = await useCustomFetch<IApiCollectionResponse<IOutput>>('/admin/outputs', {
  query: {
    page: page,
    page_size: pageSize,
    search: searchKeyword ? searchKeyword : undefined,
    project_id: project_id,
    process_id: process_id,
    line_process_id: line_id,
    shift: shift,
    status: status,
    publish_date: publish_date ? publish_date : undefined,
  },
  key: toValue(fetchDynamicKey),
  server: !loaded,
});

/**
 * @description: List transformer
 */
const outputList = computed(() => {
  const transformResponse = (outputs.value?.data || []).map((out) => ({
    id: out?.id,
    last_updated: timeAgo(out?.created_at || ''),
    workorder: out?.workorder?.code || 'N/A',
    output_actual: out?.output_actual || 0,
    output_yield: `${out?.output_yield || 0.0}%`,
    line: `${out?.line_process?.line_name} - (${out?.line_process?.process_name})`,
    status: getProdStatus(`${out?.status}`),
    joborder: `${out?.joborder?.qty}` || 'N/A',
    shift: out?.shift == 1 ? 'Day Shift' : 'Night Shift',
    process_name: out?.process?.process || 'N/A',
    project: out?.project?.name || 'N/A',
    cycle_time: `${out?.cycle_time || 0.0} secs`,
    operation_ratio: `${out?.operation_ratio || 0.0}%`,
    downtime_minutes: out?.downtime_minutes || 0.0,
    defect_qty: out?.defect_qty || 0,
    publish_date: out?.publish_date || 'N/A',
    start_datetime: formatUtc(out?.start_datetime || '') || 'N/A',
    end_datetime: formatUtc(out?.end_datetime || '') || 'N/A',
    created_at: formatUtc(out?.created_at || '') || 'N/A',
    remark: out?.remark || 'N/A',
  }));
  return {
    data: transformResponse,
    meta: outputs?.value?.metadata,
  };
});

/**
 * @param id
 * @description: Invoke when click on table delete icon
 */
const triggerSingleDeleteModal = (id: number | null) => {
  updateDeleteOption('single-delete');
  updateModal(true);
  updateRecordId(id);
};

/**
 * @param id
 * @description: Invoke when click on table edit icon
 */
const triggerNavigateToEditPage = (id: number | null) => {
  updateRecordId(id);
  return navigateTo(ROUTE.$yield('/yield/hourly-output', id?.toString()));
};

/**
 * @description: Invoke when click on delete icon apear on action bar
 */
const triggerMultipleDeleteModal = () => {
  updateDeleteOption('multiple-delete');
  updateModal(true);
};

/**
 * @description: Invoke when you click confirm button from alert modal
 */
const handleDeleteOnlyOneRecord = async () => {
  writeAsyncWrapper({
    beginBlockHandler: () => {
      updateLoading(true);
      if (toValue(recordId)) return true;
      showToast({
        type: 'warning',
        message: 'Missing record id, unable to proceed delete operation.',
      });
      updateLoading(false);
      return false;
    },
    tryBlockHandler: async () => {
      const res = await $fetch<IApiSingleResponse<null>>($url(`/admin/outputs/${recordId.value}`), {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res?.status) throw new Error('Connection to backend failed!');
      showToast({ type: 'success', message: `${res?.message}` });
    },
    finallyBlockHandler: () => {
      updateLoading(false);
      updateRecordId(null);
      updateRecordIds([]);
      updateDeleteOption(null);
      updateModal(false);
      refresh();
    },
  });
};

/**
 * @description: Invoke when you click confirm button from alert modal
 */
const handleDeleteMultipleRecords = async () => {
  writeAsyncWrapper({
    beginBlockHandler: () => {
      updateLoading(true);
      if (toValue(recordIds)?.length) return true;
      showToast({
        type: 'warning',
        message: 'Missing record ids, unable to proceed delete operation.',
      });
      updateLoading(false);
      return false;
    },
    tryBlockHandler: async () => {
      const res = await $fetch<IApiSingleResponse<null>>($url('/admin/outputs'), {
        method: 'DELETE',
        body: { output_ids: recordIds.value },
        credentials: 'include',
      });
      if (!res?.status) throw new Error('Connection to backend failed!');
      showToast({ type: 'success', message: `${res?.message}` });
    },
    finallyBlockHandler: () => {
      updateLoading(false);
      updateRecordId(null);
      updateRecordIds([]);
      updateDeleteOption(null);
      updateModal(false);
      refresh();
    },
  });
};

// --- Handler filter
const handlerFilterByShift = (value: number) => {
  shift.value = value;
};

const handlerFilterByStatus = (value: string) => {
  if (value) {
    status.value = parseInt(value);
  } else {
    status.value = undefined;
  }
};

const handlerFilterByProject = (value: number) => {
  project_id.value = value;
};

const handlerFilterByProcess = (value: number) => {
  process_id.value = value;
};

const handlerFilterByLines = (value: number) => {
  line_id.value = value;
};

/**
 * @description: This is the function which is called to delete record, it automatically determined delete condition
 */
const handleDeleteRecord = async () => {
  if (deleteOption.value == 'multiple-delete') {
    await handleDeleteMultipleRecords();
    return;
  }
  await handleDeleteOnlyOneRecord();
};

onMounted(() => {
  loaded.value = true;
});
</script>

<template>
  <ClientOnly>
    <FormDeletionModal
      v-model="isModalOpen"
      :is-loading="isLoading"
      :is-single-delete="deleteOption === 'single-delete'"
      @dismiss="updateModal(false)"
      @confirm="handleDeleteRecord"
    />

    <div>
      <div class="flex items-center justify-between px-3 pt-3">
        <GlobalSearchInput
          :is-loading="fetchingStatus === 'pending'"
          placeholder="Search by workorder ..."
          @search="updateSearchKeyword"
        />
        <div class="flex items-center gap-2">
          <Transition name="fade" mode="out-in">
            <DeleteIconButton
              v-if="
                checkExactOnePermissionExist(auth.user?.permissions || [], EPermission.YIELD_DELETE)
              "
              :is-loading="isLoading"
              :is-open="!!recordIds?.length"
              @click="triggerMultipleDeleteModal"
            />
          </Transition>
          <Button :href="ROUTE.$yield('/yield/hourly-output/create')" label="Insert Output">
            <template #leading-icon>
              <IconPlus class="size-4!" filled />
            </template>
          </Button>
          <FormVerticalSeparator />
          <ColumnDisplay
            :colums="columnsDisplay"
            @change="
              (cols) => {
                displayFields = cols;
              }
            "
          />
        </div>
      </div>

      <div class="mt-2 mb-2 h-px w-full bg-gray-200/60" />

      <FormFilterContainer class="mb-2.5 justify-end! px-0">
        <template #start-position>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-1">
              <TitleEdgeHighlighter />
              <FromTableSectionTitle
                class="pl-1"
                title="Output List"
                subtitle="Control Hourly Output"
              />
            </div>
            <Pagination
              :is-loading="fetchingStatus == 'pending'"
              :page="page"
              :page-size="pageSize"
              :total="outputList.meta?.total || 0"
              @page-change="(pValue) => (page = pValue)"
              @page-size-change="(psValue) => (pageSize = psValue)"
            />
          </div>
        </template>
        <template #end-position>
          <Filter
            :is-loading="fetchingStatus === 'pending'"
            field-display="Project"
            default-lable="Filter Project"
            :items="allConfigs.projects"
            @select="handlerFilterByProject"
          />
          <div class="h-5 w-px bg-gray-200" />
          <Filter
            :is-loading="fetchingStatus === 'pending'"
            field-display="Frontend - Area"
            default-lable="Filter Area"
            :items="allConfigs.processes"
            @select="handlerFilterByProcess"
          />
          <div class="h-5 w-px bg-gray-200" />
          <Filter
            :is-loading="fetchingStatus === 'pending'"
            field-display="Line Area"
            default-lable="Filter Line Area"
            :items="allConfigs.line_processes"
            @select="handlerFilterByLines"
          />
          <div class="h-5 w-px bg-gray-200" />
          <Filter
            :is-loading="fetchingStatus === 'pending'"
            field-display="Prod. Shift"
            default-lable="Filter Shift"
            :items="[
              { label: 'Day Shift', value: 1 },
              { label: 'Night Shift', value: 2 },
            ]"
            @select="handlerFilterByShift"
          />
          <div class="h-5 w-px bg-gray-200" />
          <Filter
            :is-loading="fetchingStatus === 'pending'"
            field-display="Proj. Status"
            default-lable="Filter Status"
            :items="prodStatusOptions"
            @select="handlerFilterByStatus"
            popup-class="min-w-44"
          />
          <div class="h-5 w-px bg-gray-200" />
          <FilterDate
            :is-loading="fetchingStatus === 'pending'"
            v-model="publish_date"
            placeholder="Filter Date"
          />
        </template>
      </FormFilterContainer>

      <div class="px-3 pb-3">
        <SmartTable
          :is-loading="fetchingStatus === 'pending'"
          :default-sort-field="'created_at'"
          :default-sort-order="'desc'"
          :default-sort-type="'date'"
          :sticky-field="'last_updated'"
          :displayFields="displayFields"
          :column-fileds="columnFields"
          :is-allow-deletion="
            checkExactOnePermissionExist(auth.user?.permissions || [], EPermission.YIELD_DELETE)
          "
          :is-allow-modification="
            checkExactOnePermissionExist(auth.user?.permissions || [], EPermission.YIELD_UPDATE)
          "
          :columns-config="{
            id: {
              key: 'id',
              label: 'No.',
              type: Number,
              width: 80,
              textHeaderClass: 'captalize text-white',
              heanderClass: 'px-8',
            },
            last_updated: {
              key: 'last_updated',
              label: 'Last Updated',
              type: String,
              width: 190,
              selfRender: true,
              sort: { sortType: 'string' },
              textHeaderClass: 'captalize text-white pl-3',
            },
            workorder: {
              key: 'workorder',
              label: 'Workorder',
              type: String,
              width: 230,
              copied: true,
              sort: { sortType: 'string' },
              textHeaderClass: 'captalize text-white',
            },
            output_actual: {
              key: 'output_actual',
              label: 'Output Actual',
              type: Number,
              width: 130,
              copied: true,
              textHeaderClass: 'captalize text-white',
            },
            output_yield: {
              key: 'output_yield',
              label: 'Output Yield (%)',
              type: String,
              width: 140,
              copied: true,
              textHeaderClass: 'captalize text-white',
            },
            line: {
              key: 'line',
              label: 'Prod. Line',
              type: String,
              width: 200,
              textHeaderClass: 'captalize text-white',
            },
            status: {
              key: 'status',
              label: 'Prod. Status',
              type: String,
              width: 140,
              selfRender: true,
              textHeaderClass: 'captalize text-white',
            },
            joborder: {
              key: 'joborder',
              label: 'Joborder QTY',
              type: String,
              width: 140,
              sort: { sortType: 'string' },
              textHeaderClass: 'captalize text-white',
            },
            shift: {
              key: 'shift',
              label: 'Prod. Shift',
              type: String,
              width: 150,
              selfRender: true,
              textHeaderClass: 'captalize text-white',
            },
            process_name: {
              key: 'process_name',
              label: 'Area',
              type: String,
              width: 180,
              sort: { sortType: 'string' },
              textHeaderClass: 'captalize text-white',
            },
            project: {
              key: 'project',
              label: 'Project',
              type: String,
              width: 220,
              copied: true,
              sort: { sortType: 'string' },
              textHeaderClass: 'captalize text-white',
            },
            cycle_time: {
              key: 'cycle_time',
              label: 'CT (unit/second)',
              type: String,
              width: 150,
              textHeaderClass: 'captalize text-white',
            },
            operation_ratio: {
              key: 'operation_ratio',
              label: 'OR (%)',
              type: String,
              width: 150,
              textHeaderClass: 'captalize text-white',
            },
            downtime_minutes: {
              key: 'downtime_minutes',
              label: 'Donwtime Minutes (Mins)',
              type: Number,
              width: 210,
              textHeaderClass: 'captalize text-white',
            },
            defect_qty: {
              key: 'defect_qty',
              label: 'Defected QTY',
              type: Number,
              width: 150,
              textHeaderClass: 'captalize text-white',
            },
            publish_date: {
              key: 'publish_date',
              label: 'Production Date',
              type: String,
              width: 180,
              textHeaderClass: 'captalize text-white',
            },
            start_datetime: {
              key: 'start_datetime',
              label: 'Start Date',
              type: String,
              width: 250,
              textHeaderClass: 'captalize text-white',
            },
            end_datetime: {
              key: 'end_datetime',
              label: 'End Date',
              type: String,
              width: 250,

              textHeaderClass: 'captalize text-white',
            },
            created_at: {
              key: 'created_at',
              label: 'Created At',
              type: String,
              width: 250,
              sort: { sortType: 'date' },
              textHeaderClass: 'captalize text-white',
            },
            remark: {
              key: 'remark',
              label: 'Remark',
              type: String,
              width: 350,
              textHeaderClass: 'captalize text-white',
            },
          }"
          :columnsData="outputList?.data || []"
          @select="updateRecordIds"
          @edit="triggerNavigateToEditPage"
          @delete="triggerSingleDeleteModal"
        >
          <template #default="{ colField, colValue }">
            <div v-if="colField == 'last_updated'" class="flex items-center gap-1.5">
              <component :is="IconClock" class="size-4! text-blue-400" filled />
              <span class="line-clamp-1 text-xs text-gray-600">{{ colValue }}</span>
            </div>

            <div v-if="colField == 'status'" class="flex items-center gap-1.5">
              <component
                :is="IconTag"
                class="size-3!"
                :class="[
                  {
                    'text-green-500': colValue == 'Running',
                    'text-amber-500': colValue == 'Cut Off',
                    'text-blue-500': colValue == 'Closed',
                  },
                ]"
                filled
              />
              <span
                class="text-sm"
                :class="[
                  {
                    'text-green-500': colValue == 'Running',
                    'text-amber-500': colValue == 'Cut Off',
                    'text-blue-400': colValue == 'Closed',
                  },
                ]"
                >{{ colValue }}</span
              >
            </div>

            <div v-if="colField == 'shift'" class="flex items-center gap-1.5">
              <div
                class="size-1.5 rounded-full"
                :class="[
                  {
                    'bg-yellow-500': colValue == 'Day Shift',
                    'bg-blue-400': colValue == 'Night Shift',
                  },
                ]"
              />
              <span
                class="text-sm"
                :class="[
                  {
                    'text-yellow-500': colValue == 'Day Shift',
                    'text-blue-400': colValue == 'Night Shift',
                  },
                ]"
                >{{ colValue }}</span
              >
            </div>
          </template>
        </SmartTable>
      </div>
    </div>
  </ClientOnly>
</template>
