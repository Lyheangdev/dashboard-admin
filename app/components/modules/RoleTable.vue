<script setup lang="ts">
import type { IRole } from '~/shared/types/api.interface';
import IconPlus from '~~/public/icons/plus.svg';

const columnFields = defineColumnFields(['id', 'role', 'remark']);

const columnsDisplay = buildColumnsDisplay([...columnFields], { exclude_id: true });
const displayFields = ref<string[]>([...columnFields]);

const {
  isLoading,
  isModalOpen,
  searchKeyword,
  deleteOption,
  recordId,
  updateRecordId,
  updateRecordIds,
  updateDeleteOption,
  updateLoading,
  updateModal,
} = useListQueryCommonState();

const { $url } = useApiUrlBuilder();

const {
  data: roles,
  status: fetchingStatus,
  refresh,
} = await useCustomFetch<IApiCollectionResponse<IRole>>('/admin/roles', { key: 'roles' });

/**l
 * @description: List transformer
 */
const tranformList = computed(() => {
  const transformResponse = (roles.value?.data || []).map((p) => ({
    id: p?.id,
    role: p?.role,
    remark: p?.remark ?? 'Not specified',
  }));
  return {
    data: transformResponse,
    meta: { total: transformResponse?.length || 0 },
  };
});

const roleList = computed(() => {
  const keyword = (toValue(searchKeyword) || '').toLocaleLowerCase();
  if (!keyword) return tranformList.value;
  const filterResult = tranformList.value.data.filter((p) =>
    p.role?.toLowerCase()?.includes(keyword),
  );
  return { data: filterResult, meta: { total: filterResult?.length || 0 } };
});

/**
 * @param id
 * @description: Invoke when click on table edit icon
 */
const triggerNavigateToEditPage = (id: number | null) => {
  updateRecordId(id);
  return navigateTo(ROUTE.$settings('/settings/roles', id?.toString()));
};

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
      const res = await $fetch<IApiSingleResponse<null>>($url(`/admin/roles/${recordId.value}`), {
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
 * @description: This is the function which is called to delete record, it automatically determined delete condition
 */
const handleDeleteRecord = async () => {
  await handleDeleteOnlyOneRecord();
  // if (deleteOption.value == 'multiple-delete') {
  //   await handleDeleteMultipleRecords();
  //   return;
  // }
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
      <div class="flex items-center justify-between px-3 pt-3">
        <GlobalLocalSearchInput
          v-model="searchKeyword"
          :is-loading="isLoading"
          placeholder="Search by system role ..."
          input-class="min-w-60!"
        />

        <div class="flex items-center gap-2">
          <!-- <Transition name="fade" mode="out-in">
            <DeleteIconButton
              :is-loading="isLoading"
              :is-open="!!recordIds?.length"
              @click="triggerMultipleDeleteModal"
            />
          </Transition> -->
          <div class="text-sm text-gray-600">
            <span class="font-bold">Total: </span> {{ roleList?.meta?.total }}
          </div>

          <FormVerticalSeparator />
          <Button :href="ROUTE.$settings('/settings/roles/create')" label="Create Role">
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
              class="pl-1"
              title="Role List"
              subtitle="Control system role"
            />
          </div>
        </template>
      </FormFilterContainer>

      <div class="px-3 pb-3">
        <SmartTable
          :is-loading="fetchingStatus === 'pending' || isLoading"
          :default-sort-field="'role'"
          :default-sort-order="'asc'"
          :default-sort-type="'string'"
          :sticky-field="'role'"
          :displayFields="displayFields"
          :column-fileds="columnFields"
          :columns-config="{
            id: {
              key: 'id',
              label: 'No.',
              type: Number,
              copied: true,
              width: 110,
              textHeaderClass: 'captalize text-white',
              heanderClass: 'px-8',
            },
            role: {
              key: 'role',
              label: 'System Role',
              type: String,
              width: 250,
              copied: true,
              sort: { sortType: 'string' },
              textHeaderClass: 'captalize text-white',
            },
            remark: {
              key: 'remark',
              label: 'Remark',
              type: String,
              width: 255,
              textHeaderClass: 'captalize text-white',
              textClass: 'text-gray-300 font-normal',
            },
          }"
          :columnsData="roleList?.data || []"
          @select="updateRecordIds"
          @edit="triggerNavigateToEditPage"
          @delete="triggerSingleDeleteModal"
        >
        </SmartTable>
      </div>
    </div>
  </ClientOnly>
</template>
