<script setup lang="ts">
import type { ICustomer, IDowntimeInfo } from '~/shared/types/api.interface';
import { checkExactOnePermissionExist } from '~/shared/utils/authorities-helper';
import { EPermission } from '~/shared/utils/authorities.enum';
import IconPlus from '~~/public/icons/plus.svg';

const columnFields = defineColumnFields(['id', 'code', 'symptom', 'remark']);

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
    code: p?.code || '',
    symptom: p?.symptom || '',
    remark: p?.remark ?? 'N/A',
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
  <ClientOnly>
    <FormDeletionModal
      v-model="isModalOpen"
      :is-loading="isLoading"
      :is-single-delete="deleteOption === 'single-delete'"
      @dismiss="updateModal(false)"
      @confirm="handleDeleteRecord"
    />

    <div>
      <div class="flex items-center justify-between pt-3 pr-3 pb-1 pl-1">
        <FormFilterContainer>
          <template #start-position>
            <FromTableSectionTitle
              class="py-0"
              title="Downtime Info List"
              subtitle="View ours downtime info list"
            />
          </template>
        </FormFilterContainer>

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
            <span class="font-medium">Total</span> {{ downtimeInfoList?.meta?.total }}
          </div>
          <FormVerticalSeparator />
          <GlobalLocalSearchInput
            v-model="searchKeyword"
            :is-loading="false"
            placeholder="Search by ( code | symptom ) ..."
          />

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

      <div class="mt-2 mb-2 h-px w-full bg-gray-200/40" />

      <div class="px-3 pb-3">
        <SmartTable
          :is-loading="fetchingStatus === 'pending'"
          :default-sort-field="'code'"
          :default-sort-order="'asc'"
          :default-sort-type="'string'"
          :sticky-field="'code'"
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
          }"
          :columnsData="downtimeInfoList?.data || []"
          @select="updateRecordIds"
          @edit="triggerNavigateToEditPage"
          @delete="triggerSingleDeleteModal"
        >
        </SmartTable>
      </div>
    </div>
  </ClientOnly>
</template>
