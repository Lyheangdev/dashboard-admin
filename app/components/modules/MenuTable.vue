<script setup lang="ts">
import type { IMenu } from '~/shared/types/api.interface';

const columnFields = defineColumnFields(['id', 'menu', 'miscellaneous', 'note']);

const columnsDisplay = buildColumnsDisplay([...columnFields], { exclude_id: true });
const displayFields = ref<string[]>([...columnFields]);

const { searchKeyword } = useListQueryCommonState();

const { data: menus, status: fetchingStatus } = await useCustomFetch<IApiCollectionResponse<IMenu>>(
  '/admin/menus',
  { key: 'menus' },
);

/**
 * @description: List transformer
 */
const tranformList = computed(() => {
  const transformResponse = (menus.value?.data || []).map((p) => ({
    id: p?.id,
    menu: p?.menu,
    miscellaneous: p?.miscellaneous ?? 'Not specified',
    note: p?.note ?? 'Not specified',
  }));
  return {
    data: transformResponse,
    meta: { total: transformResponse?.length || 0 },
  };
});

const menuList = computed(() => {
  const keyword = (toValue(searchKeyword) || '').toLocaleLowerCase();
  if (!keyword) return tranformList.value;

  const filterResult = tranformList.value.data.filter(
    (p) =>
      p.menu?.toLowerCase()?.includes(keyword) ||
      p.miscellaneous?.toLocaleLowerCase().includes(keyword),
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
          placeholder="Search by menu ..."
        />

        <div class="flex items-center gap-2">
          <div class="text-sm text-gray-600">
            <span class="font-bold">Total: </span> {{ menuList?.meta?.total }}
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
              title="Menu List"
              subtitle="View & control system menu"
            />
          </div>
        </template>
      </FormFilterContainer>

      <div class="px-3 pb-3">
        <SmartTable
          :is-loading="fetchingStatus === 'pending'"
          :hide-options="true"
          :default-sort-field="'menu'"
          :default-sort-order="'asc'"
          :default-sort-type="'string'"
          :sticky-field="'menu'"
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
            menu: {
              key: 'menu',
              label: 'Menu',
              type: String,
              width: 200,
              sort: { sortType: 'string' },
              textHeaderClass: 'captalize text-white',
            },
            miscellaneous: {
              key: 'miscellaneous',
              label: 'Miscellaneous',
              type: String,
              width: 250,
              textHeaderClass: 'captalize text-white',
              textClass: 'text-gray-300 font-normal',
            },
            note: {
              key: 'note',
              label: 'Note',
              type: String,
              width: 255,
              textHeaderClass: 'captalize text-white',
              textClass: 'text-gray-300 font-normal',
            },
          }"
          :columnsData="menuList?.data || []"
        >
        </SmartTable>
      </div>
    </div>
  </ClientOnly>
</template>
