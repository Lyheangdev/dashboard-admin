<script setup lang="ts">
import type { IUser } from '~/shared/types/api.interface';
import IconConnect from '~~/public/icons/connect.svg';

const columnFields = defineColumnFields(['id', 'fullname', 'email', 'role']);

const columnsDisplay = buildColumnsDisplay([...columnFields], { exclude_id: true });
const displayFields = ref<string[]>([...columnFields]);

const {
  isLoading,
  isModalOpen,
  deleteOption,
  searchKeyword,
  recordId,
  updateRecordId,
  updateRecordIds,
  updateModal,
  updateDeleteOption,
  updateLoading,
} = useListQueryCommonState();

const {
  data: usersAccessibility,
  status: fetchingStatus,
  refresh,
} = await useCustomFetch<IApiCollectionResponse<IUser>>('/admin/system-access', {
  key: 'users-accessibility',
});

const { $url } = useApiUrlBuilder();

/**
 * @description: List transformer
 */
const tranformList = computed(() => {
  const transformResponse = (usersAccessibility.value?.data || []).map((p) => ({
    id: p?.id,
    fullname: `${p?.first_name} ${p?.last_name}`,
    email: p?.email,
    role: p?.role?.role ?? 'Unspecified',
  }));
  return {
    data: transformResponse,
    meta: { total: transformResponse?.length || 0 },
  };
});

const usersAccessibilityList = computed(() => {
  const keyword = (toValue(searchKeyword) || '').toLocaleLowerCase();
  if (!keyword) return tranformList.value;

  const filterResult = tranformList.value.data.filter(
    (p) =>
      p.fullname?.toLowerCase()?.includes(keyword) ||
      p.email?.toLocaleLowerCase().includes(keyword),
  );
  return { data: filterResult, meta: { total: filterResult?.length || 0 } };
});

const triggerNavigateToEditPage = (id: number | null) => {
  updateRecordId(id);
  return navigateTo(ROUTE.$settings('/settings/user-accessibility', id?.toString()));
};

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
      const res = await $fetch<IApiSingleResponse<null>>(
        $url(`/admin/system-access/user/${recordId.value}`),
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

const handleDeleteRecord = async () => {
  // if (deleteOption.value == 'multiple-delete') {
  //   await handleDeleteMultipleRecords();
  //   return;
  // }
  await handleDeleteOnlyOneRecord();
};
</script>

<template>
  <ClientOnly>
    <FormDeletionModal
      title="Unlink Accessibility"
      subtitle="Are you sure to link this user access?"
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
          placeholder="Search by ( fullname | email ) ..."
        />

        <div class="flex items-center gap-2">
          <div class="text-sm text-gray-600">
            <span class="font-bold">Total: </span> {{ usersAccessibilityList?.meta?.total }}
          </div>
          <FormVerticalSeparator />
          <Button
            :href="ROUTE.$settings('/settings/user-accessibility/create')"
            label="Bind Role To User"
          >
            <template #leading-icon>
              <IconConnect class="size-4!" filled />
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
              title="User Access List"
              subtitle="Control user & role binding"
            />
          </div>
        </template>
      </FormFilterContainer>

      <div class="px-3 pb-3">
        <SmartTable
          :is-loading="fetchingStatus === 'pending'"
          :default-sort-field="'resource'"
          :default-sort-order="'asc'"
          :default-sort-type="'string'"
          :sticky-field="'fullname'"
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
            fullname: {
              key: 'fullname',
              label: 'Full Name',
              type: String,
              width: 240,
              copied: true,
              sort: { sortType: 'string' },
              textHeaderClass: 'captalize text-white',
            },
            email: {
              key: 'email',
              label: 'Email',
              type: String,
              width: 300,
              copied: true,
              textHeaderClass: 'captalize text-white',
              textClass: 'text-gray-300 font-normal',
            },
            role: {
              key: 'role',
              label: 'Role',
              type: String,
              width: 180,
              textHeaderClass: 'captalize text-white',
              textClass: 'text-gray-300 font-normal',
            },
          }"
          :columnsData="usersAccessibilityList?.data || []"
          @select="updateRecordIds"
          @edit="triggerNavigateToEditPage"
          @delete="triggerSingleDeleteModal"
        >
        </SmartTable>
      </div>
    </div>
  </ClientOnly>
</template>
