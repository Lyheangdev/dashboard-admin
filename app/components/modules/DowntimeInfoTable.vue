<script setup lang="ts">
import type { IDowntimeInfo } from '~/shared/types/api.interface';
import { checkExactOnePermissionExist } from '~/shared/utils/authorities-helper';
import { EPermission } from '~/shared/utils/authorities.enum';
import IconPlus from '~~/public/icons/plus.svg';
import IconClock from '~~/public/icons/clock.svg';

const columnFields = defineColumnFields([
  'id',
  'last_updated',
  'code',
  'symptom',
  'remark',
  'created_at',
  'updated_at',
  'created_by',
]);

const columnsDisplay = buildColumnsDisplay([...columnFields], { exclude_id: true });
const displayFields = ref<string[]>([...columnFields]);

const {
  searchKeyword,
  isLoading,
  isModalOpen,
  deleteOption,
  recordId,
  recordIds,
  updateLoading,
  updateRecordIds,
  updateDeleteOption,
  updateModal,
  updateRecordId,
} = useListQueryCommonState();

const { $url } = useApiUrlBuilder();

const {
  data: downtime_infos,
  status: fetchingStatus,
  refresh,
} = await useCustomFetch<IApiCollectionResponse<IDowntimeInfo>>('/admin/downtime_infos', {
  key: 'downtime_infos',
});

const auth = useAuthStore();

/**
 * @description: List transformer
 */
const tranformList = computed(() => {
  const transformResponse = (downtime_infos.value?.data || []).map((p) => ({
    id: p?.id,
    last_updated: timeAgo(p?.created_at || ''),
    code: p?.code || '',
    symptom: p?.symptom || '',
    remark: p?.remark ?? 'N/A',
    created_at: formatUtc(p?.created_at ?? '') ?? 'N/A',
    updated_at: formatUtc(p?.updated_at ?? '') ?? 'N/A',
    created_by: p?.created_by ?? 'Unknown',
  }));
  return {
    data: transformResponse,
    meta: { total: transformResponse?.length || 0 },
  };
});

const downtimeInfoList = computed(() => {
  const keyword = (toValue(searchKeyword) || '').toLocaleLowerCase();
  if (!keyword) return tranformList.value;

  const filterResult = tranformList.value.data.filter(
    (p) =>
      p.code?.toLowerCase()?.includes(keyword) || p.symptom?.toLocaleLowerCase().includes(keyword),
  );
  return { data: filterResult, meta: { total: filterResult?.length || 0 } };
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
  return navigateTo(ROUTE.$resources('/resources/downtime-info', id?.toString()));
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
      const res = await $fetch<IApiSingleResponse<null>>(
        $url(`/admin/downtime_infos/${recordId.value}`),
        {
          method: 'DELETE',
          credentials: 'include',
        },
      );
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
      const res = await $fetch<IApiSingleResponse<null>>($url('/admin/downtime_infos'), {
        method: 'DELETE',
        body: { downtime_info_ids: recordIds.value },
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

const handleDeleteRecord = async () => {
  if (deleteOption.value == 'multiple-delete') {
    await handleDeleteMultipleRecords();
    return;
  }
  await handleDeleteOnlyOneRecord();
};
</script>

<template>
  <FormDeletionModal
    v-model="isModalOpen"
    :is-loading="isLoading"
    :is-single-delete="deleteOption === 'single-delete'"
    @dismiss="updateModal(false)"
    @confirm="handleDeleteRecord"
  />

  <div>
    <div class="flex items-center justify-between px-3 pt-3">
      <GlobalLocalSearchInput
        v-model="searchKeyword"
        :is-loading="false"
        placeholder="Search by ( code | symptom ) ..."
      />

      <div class="flex items-center gap-2">
        <Transition name="fade" mode="out-in">
          <DeleteIconButton
            v-if="
              checkExactOnePermissionExist(
                auth.user?.permissions || [],
                EPermission.DOWNTIME_INFO_DELETE,
              )
            "
            :is-loading="isLoading"
            :is-open="!!recordIds?.length"
            @click="triggerMultipleDeleteModal"
          />
        </Transition>

        <div class="text-sm text-gray-600">
          <span class="font-bold">Total: </span> {{ downtimeInfoList?.meta?.total }}
        </div>

        <FormVerticalSeparator />

        <Button
          :href="ROUTE.$resources('/resources/downtime-info/create')"
          label="Create Downtime Info"
        >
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

    <FormFilterContainer>
      <template #start-position>
        <div class="div flex items-center gap-2">
          <TitleEdgeHighlighter />
          <FromTableSectionTitle
            class="py-0"
            title="Downtime Info List"
            subtitle="View ours downtime info list"
          />
        </div>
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
        :columns-config="{
          id: {
            key: 'id',
            label: 'No.',
            type: Number,
            width: 90,
            textHeaderClass: 'captalize text-white',
            heanderClass: 'px-8',
          },
          last_updated: {
            key: 'last_updated',
            label: 'Last Updated',
            type: String,
            width: 190,
            selfRender: true,
            textHeaderClass: 'captalize text-white pl-3',
          },
          code: {
            key: 'code',
            label: 'Downtime Code',
            type: String,
            copied: true,
            width: 250,
            sort: { sortType: 'string' },
            textHeaderClass: 'captalize text-white',
          },
          symptom: {
            key: 'symptom',
            label: 'Downtime Symptom',
            type: String,
            copied: true,
            width: 350,
            sort: { sortType: 'string' },
            textHeaderClass: 'captalize text-white',
          },
          remark: {
            key: 'remark',
            label: 'Remark',
            type: String,
            width: 230,
            textHeaderClass: 'captalize text-white',
            textClass: 'text-gray-300 font-normal',
          },
          created_at: {
            key: 'created_at',
            label: 'Created At',
            type: String,
            width: 230,
            sort: { sortType: 'date' },
            textHeaderClass: 'captalize text-white',
          },
          updated_at: {
            key: 'updated_at',
            label: 'Updated At',
            type: String,
            width: 230,
            textHeaderClass: 'captalize text-white',
          },
          created_by: {
            key: 'created_by',
            label: 'Created By',
            type: String,
            width: 120,
            textHeaderClass: 'captalize text-white',
          },
        }"
        :columnsData="downtimeInfoList?.data || []"
        @select="updateRecordIds"
        @edit="triggerNavigateToEditPage"
        @delete="triggerSingleDeleteModal"
      >
        <template #default="{ colField, colValue }">
          <div v-if="colField == 'last_updated'" class="flex items-center gap-1.5">
            <component :is="IconClock" class="size-4! text-blue-400" filled />
            <span class="line-clamp-1 text-xs text-gray-600">{{ colValue }}</span>
          </div>
        </template>
      </SmartTable>
    </div>
  </div>
</template>
