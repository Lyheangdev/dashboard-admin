<script setup lang="ts">
import type { IPermission } from '~/shared/types/api.interface';

const columnFields = defineColumnFields(['id', 'resource', 'action']);

const columnsDisplay = buildColumnsDisplay([...columnFields], { exclude_id: true });
const displayFields = ref<string[]>([...columnFields]);

const { searchKeyword } = useListQueryCommonState();

const { data: permissions, status: fetchingStatus } = await useCustomFetch<
  IApiCollectionResponse<IPermission>
>('/admin/permissions', {
  key: 'permissions',
});

/**
 * @description: List transformer
 */
const tranformList = computed(() => {
  const transformResponse = (permissions.value?.data || []).map((p) => ({
    id: p?.id,
    resource: p?.resource,
    action: p?.action,
  }));
  return {
    data: transformResponse,
    meta: { total: transformResponse?.length || 0 },
  };
});

const permissionList = computed(() => {
  const keyword = (toValue(searchKeyword) || '').toLocaleLowerCase();
  if (!keyword) return tranformList.value;

  const filterResult = tranformList.value.data.filter(
    (p) =>
      p.action?.toLowerCase()?.includes(keyword) ||
      p.resource?.toLocaleLowerCase().includes(keyword),
  );
  return { data: filterResult, meta: { total: filterResult?.length || 0 } };
});
</script>

<template>
  <ClientOnly>
    <div>
      <div class="flex items-center justify-between px-3 pt-3">
        <GlobalLocalSearchInput
          v-model="searchKeyword"
          :is-loading="false"
          placeholder="Search by ( resource | action ) ..."
        />

        <div class="flex items-center gap-2">
          <div class="text-sm text-gray-600">
            <span class="font-bold">Total: </span> {{ permissionList?.meta?.total }}
          </div>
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
              title="Permission List"
              subtitle="View system permissions"
            />
          </div>
        </template>
      </FormFilterContainer>

      <div class="px-3 pb-3">
        <SmartTable
          :is-loading="fetchingStatus === 'pending'"
          :hide-options="true"
          :default-sort-field="'resource'"
          :default-sort-order="'asc'"
          :default-sort-type="'string'"
          :sticky-field="'resource'"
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
            resource: {
              key: 'resource',
              label: 'Resource',
              type: String,
              width: 240,
              sort: { sortType: 'string' },
              textHeaderClass: 'captalize text-white',
            },
            action: {
              key: 'action',
              label: 'Action',
              type: String,
              width: 255,
              copied: true,
              textHeaderClass: 'captalize text-white',
              textClass: 'text-gray-300 font-normal',
            },
          }"
          :columnsData="permissionList?.data || []"
        >
        </SmartTable>
      </div>
    </div>
  </ClientOnly>
</template>
