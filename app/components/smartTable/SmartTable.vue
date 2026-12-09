<script setup lang="ts" generic="T extends IColumnsField, K extends ICollumnHeader<T>">
import IconNotFoundData from '~~/public/icons/not-found-data.svg';
import IconEdit from '~~/public/icons/edit.svg';
import IconDelete from '~~/public/icons/trash.svg';
import IconOption from '~~/public/icons/options.svg';

import dayjs from 'dayjs';

interface Props {
  hideOptions?: boolean;
  isLoading?: boolean;
  columnFileds: T;
  columnsConfig: K;
  displayFields: string[];
  defaultSortField: string;
  defaultSortOrder?: ISortOrder;
  defaultSortType?: ISortType;
  stickyField?: string;
  columnsData: ICollumnData<K>[];
  isAllowDeletion?: boolean;
  isAllowModification?: boolean;
}

const emiter = defineEmits<{
  (event: 'select', ids: number[]): void;
  (event: 'delete', id: number | null): void;
  (event: 'edit', id: number | null): void;
}>();

interface ISorting {
  key: string;
  order: ISortOrder;
  type: ISortType;
}

const props = withDefaults(defineProps<Props>(), {
  isLoading: false,
  hideOptions: false,
  isAllowDeletion: true,
  isAllowModification: true,
});
const recordIds = ref<Set<number>>(new Set());
const sorting = reactive<ISorting>({
  key: `${props.defaultSortField}`,
  type: props?.defaultSortType || 'number',
  order: props?.defaultSortOrder || 'asc',
});

/**
 * @description: Hold all columns configuration
 */
const headerConfigs = computed(
  () => Object.values(props.columnsConfig) as ICollumnHeaderValue<T>[],
);

/**
 * @description: sort record row
 */
const recordsData = computed(() => {
  if (!sorting?.key || !sorting?.order || !sorting?.type) {
    return props.columnsData;
  }

  const sortedData = [...props.columnsData].sort((a, b) => {
    const sKey = sorting.key as keyof K;
    const sType = sorting.type as ISortType;
    const sSortOrder = sorting.order as ISortOrder;

    if (sKey && sType === 'number') {
      // sort by number field
      const first = Number(a[sKey]);
      const second = Number(b[sKey]);
      return sSortOrder === 'asc' ? first - second : second - first;
    } else if (sKey && sType == 'date') {
      // sort by date field
      const first = String(a[sKey]);
      const second = String(b[sKey]);
      return sSortOrder === 'asc'
        ? dayjs(first).valueOf() - dayjs(second).valueOf()
        : dayjs(second).valueOf() - dayjs(first).valueOf();
    }
    const first = String(a[sKey]);
    const second = String(b[sKey]);
    return sSortOrder === 'asc' ? first.localeCompare(second) : second.localeCompare(first);
  });

  return sortedData;
});

/**
 * @description: Extract column config
 */
const extractColumnConfig = (key: keyof K) => {
  const config = props.columnsConfig[key] as ICollumnHeaderValue<T>;
  return config;
};

/**
 * @description: Extract row data
 */
const extractRowDataProperty = (row: ICollumnData<K>, key: keyof K) => {
  const propertyValue = row[key];
  return propertyValue;
};

/**
 * @description: Hold as {key: value} -> ex: {id: 230, email: 340}, which 230 & 340 are width
 */
const reactiveColumnsWidth = reactive(
  Object.fromEntries(
    Object.entries(props.columnsConfig).map(([key, config]) => {
      const parseConfig = config as ICollumnHeaderValue<T>;
      return [key, parseConfig.width];
    }),
  ),
);

const dynamicMinWithTable = computed(() => {
  const lastColumnWidth = 240; //-- Please adjust this value if you want the last column minWidth
  return Object.values(reactiveColumnsWidth).reduce((p, n) => p + n, lastColumnWidth);
});

/**
 * @description: This fuction will invoked only when each column is get resized
 * @param key
 * @param width
 */
const handleColumnWidthResize = (key: string, width: number) => {
  reactiveColumnsWidth[key] = width;
};

/**
 * @description: Handle select all table records
 */
const handleSelectAll = (isChecked: boolean) => {
  if (!isChecked) {
    recordIds.value.clear();
    return;
  }

  const ids = (props.columnsData || [])
    .map((data) => {
      const id = (data as Record<string, unknown>)['id'];
      return id;
    })
    .filter((id) => typeof id === 'number');

  if (!ids?.length) return;
  recordIds.value = new Set(ids);
};

/**
 * @description: Handle select each table record
 */
const handleSelectIndividual = (isChecked: boolean, recordId: number | null | undefined) => {
  if (!recordId) return;
  if (isChecked) recordIds.value.add(recordId);
  else recordIds.value.delete(recordId);
};

//--- Watch active record selection ids
watch(
  recordIds,
  (ids) => {
    emiter('select', [...ids]);
  },
  { deep: true, immediate: false },
);

/**
 * @description: Handle sorting
 */
const handleSorting = (key: string, order: ISortOrder, type: ISortType) => {
  sorting.key = key;
  sorting.order = order;
  sorting.type = type;
};

/**
 * @description: Check sticky field
 */
const checkStickyField = (colKey?: string | null) => {
  if (!props?.stickyField || !colKey) return false;
  return colKey == props.stickyField;
};

// ---
const handleEdit = (id: number | null) => {
  emiter('edit', id);
};

const handleDelete = (id: number | null) => {
  emiter('delete', id);
};
</script>

<template>
  <ClientOnly>
    <div class="relative">
      <!-- Overlay loading -->
      <div
        v-if="isLoading"
        class="absolute top-0 right-0 bottom-0 left-0 z-40 h-full w-full animate-pulse bg-white/70"
      />

      <ScrollableWrapper :is-loading="isLoading" ref="tableScroll">
        <table class="w-full table-fixed" :style="{ minWidth: `${dynamicMinWithTable}px` }">
          <thead>
            <tr>
              <!--! Select all record -->
              <th
                :style="{ width: `40px` }"
                class="sticky left-0 z-10! bg-blue-400/90 last:border-r-0"
              >
                <div class="flex items-center justify-center">
                  <SmartCheckBox :disabled="isLoading" @change="handleSelectAll" />
                </div>
              </th>

              <!--! If you want other field to left sticky instead, just change the value of (i) which respect to the field index -->
              <template
                v-for="([colKey, config], i) in Object.entries(columnsConfig)"
                :key="colKey"
              >
                <SmartColumn
                  v-if="displayFields.includes(colKey)"
                  :columnConfigs="config as ICollumnHeaderValue<T>"
                  :is-last-colmn="i == (headerConfigs || []).length - 1"
                  :class="{ 'sticky left-10 z-10 backdrop-blur-sm': checkStickyField(colKey) }"
                  @change="
                    (width) => {
                      handleColumnWidthResize(colKey, width);
                    }
                  "
                  @sort="
                    (sortOrder) =>
                      handleSorting(
                        colKey,
                        sortOrder,
                        (config as ICollumnHeaderValue<T>)?.sort?.sortType as ISortType,
                      )
                  "
                />
              </template>

              <!--! Row Action -->
              <th
                v-if="!hideOptions && (isAllowDeletion || isAllowModification)"
                :style="{ width: `80px` }"
                class="sticky right-0 z-10 bg-blue-400 last:border-r-0"
              >
                <div class="flex items-center justify-center gap-1">
                  <IconOption class="mt-1 size-3.5! text-gray-100" filled />
                  <span class="text-xs text-white">Options</span>
                </div>
              </th>
            </tr>
          </thead>

          <tbody>
            <template v-if="!recordsData?.length">
              <tr>
                <td :colspan="Object.keys(columnsConfig)?.length + 1">
                  <div class="flex flex-col items-center justify-center bg-blue-50 py-8">
                    <IconNotFoundData class="size-12! text-blue-400" filled />
                    <h5 class="text-sm font-medium">Data not found</h5>
                    <p class="text-xs">Try to refetch your data again!</p>
                  </div>
                </td>
              </tr>
            </template>
            <template v-else>
              <tr
                v-for="(row, i) in recordsData"
                :key="i"
                class="border-b border-b-white/70 duration-200 ease-linear last:border-none even:bg-blue-200 hover:bg-blue-400"
                :class="[
                  {
                    'bg-blue-500 even:bg-blue-500': recordIds.has(
                      extractRowDataProperty(row, 'id') as number,
                    ),
                  },
                ]"
              >
                <!--!select individual record  -->
                <td
                  class="borde-r sticky left-0 z-10! border-r-white bg-blue-50 text-sm last:border-none"
                >
                  <div class="relative flex items-center justify-center">
                    <SmartCheckBox
                      :is-checked="recordIds.has(extractRowDataProperty(row, 'id') as number)"
                      :disabled="isLoading"
                      @change="
                        (checked) =>
                          handleSelectIndividual(
                            checked,
                            (row as Record<string, any>)['id'] as number,
                          )
                      "
                    />
                  </div>
                </td>

                <!--! If you want other field to left sticky instead, just change the value of (j) which respect to the field index  -->
                <template
                  v-for="([colKey, valueData], j) in Object.entries(row)"
                  :key="`${i}_${j}`"
                >
                  <td
                    v-if="displayFields.includes(String(colKey))"
                    class="border-r border-r-white/70 bg-blue-50/70 text-sm last:border-none"
                    :class="[
                      'px-5 py-2.5',
                      {
                        'sticky left-10 z-10 bg-blue-100! px-8 text-center font-medium':
                          checkStickyField(colKey),
                      },
                      headerConfigs[i]?.class,
                    ]"
                  >
                    <!-- Column Data -->
                    <template v-if="extractColumnConfig(colKey)?.selfRender">
                      <slot :col-field="colKey" :col-value="String(valueData)" />
                    </template>
                    <template v-else>
                      <div class="flex items-center gap-2">
                        <CopyClipboard
                          v-if="!!extractColumnConfig(colKey)?.copied"
                          :text="String(valueData)"
                        />
                        <span
                          class="line-clamp-1 text-[13px] text-gray-700"
                          :class="extractColumnConfig(colKey)?.textClass"
                          >{{ valueData }}</span
                        >
                      </div>
                    </template>
                  </td>
                </template>

                <!-- Actions -->
                <td
                  v-if="!hideOptions && (isAllowDeletion || isAllowModification)"
                  class="sticky right-0 z-10 border-b-0 bg-blue-100 font-medium"
                >
                  <div class="flex items-center">
                    <div
                      v-if="Boolean(isAllowModification)"
                      class="flex h-7 w-1/2 grow items-center justify-center gap-1"
                    >
                      <button
                        @click.stop="
                          () => {
                            const id = row?.['id'] as unknown as number;
                            handleEdit(id);
                          }
                        "
                        class="cursor-pointer rounded-[5px] bg-white p-1"
                      >
                        <IconEdit class="size-3.5! text-blue-400" filled />
                      </button>
                    </div>
                    <div v-if="Boolean(isAllowDeletion)" class="h-7 w-px bg-white/60" />
                    <div
                      v-if="Boolean(isAllowDeletion)"
                      role="button"
                      class="flex h-7 w-1/2 grow items-center justify-center gap-1"
                    >
                      <button
                        @click.stop="
                          () => {
                            const id = row?.['id'] as unknown as number;
                            handleDelete(id);
                          }
                        "
                        class="cursor-pointer rounded-[5px] bg-blue-400 p-1"
                      >
                        <IconDelete class="size-3.5! text-white" filled />
                      </button>
                    </div>
                  </div>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </ScrollableWrapper>

      <!-- Data fetching loader -->
      <div class="flex items-center justify-between rounded-b-lg bg-blue-400/90 py-2 pr-2.5 pl-1.5">
        <span class="rounded-sm px-3 py-0.5 text-[11px] font-medium text-white"
          >Copyright ©{{ new Date().getFullYear() }}</span
        >
        <SmartLoader :is-loading="isLoading" />
        <span class="text-[11px] text-white">Smart Table 1.0.0</span>
      </div>
    </div>
  </ClientOnly>
</template>
