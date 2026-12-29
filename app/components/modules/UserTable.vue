<script setup lang="ts">
import type { IUser } from '~/shared/types/api.interface';

import IconPlus from '~~/public/icons/plus.svg';
import { EUSER_STATUS } from '~/shared/utils/user.enum';
import { checkExactOnePermissionExist } from '~/shared/utils/authorities-helper';
import { EPermission } from '~/shared/utils/authorities.enum';

const columnFields = defineColumnFields([
  'id',
  'first_name',
  'last_name',
  'email',
  'bio',
  'role',
  'code',
  'status',
  'isBanned',
  'created_at',
  'created_by',
]);

const columnsDisplay = buildColumnsDisplay([...columnFields]);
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

const isBanned = ref<boolean | undefined>(undefined);
const status = ref<number | undefined>(undefined);
const auth = useAuthStore();

const { $url } = useApiUrlBuilder();

/**
 *@description: Fetch all users [SSR] fetching by default
 */
const fetchDynamicKey = computed(() => {
  return `users-${page.value}-${pageSize.value}-${searchKeyword.value}-${isBanned.value}-${status.value}`;
});

const {
  data: users,
  status: fetchingStatus,
  refresh,
} = await useCustomFetch<IApiCollectionResponse<IUser>>('/admin/users', {
  query: {
    page: page,
    page_size: pageSize,
    search: searchKeyword,
    isBanned: isBanned,
    status: status,
  },
  key: toValue(fetchDynamicKey),
});

/**
 * @description: List transformer
 */
const userList = computed(() => {
  const transformResponse = (users.value?.data || []).map((u) => ({
    id: u?.id,
    email: u?.email,
    status: u?.status == EUSER_STATUS.INACTIVE ? 'Deactivated' : 'Activated',
    isBanned: u?.isBanned ? 'Banned' : 'Unbanned',
    code: u?.code || 'N/A',
    role: u?.role?.role || 'Unspecified',
    first_name: u?.first_name || 'N/A',
    last_name: u?.last_name || 'N/A',
    bio: u?.bio || 'N/A',
    created_at: formatUtc(u?.created_at || '') || 'N/A',
    created_by: u?.created_by || 'Unknown',
  }));
  return {
    data: transformResponse,
    meta: users?.value?.metadata,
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
  return navigateTo(ROUTE.$settings('/settings/users', id?.toString()));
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
      const res = await $fetch<IApiSingleResponse<null>>($url(`/admin/users/${recordId.value}`), {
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
      const res = await $fetch<IApiSingleResponse<null>>($url('/admin/users'), {
        method: 'DELETE',
        body: { user_ids: recordIds.value },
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
      <div class="flex items-center justify-between px-3 pt-3">
        <GlobalSearchInput
          :is-loading="fetchingStatus === 'pending'"
          placeholder="Search by (email | code) ..."
          @search="updateSearchKeyword"
        />
        <div class="flex items-center gap-2">
          <Transition name="fade" mode="out-in">
            <DeleteIconButton
              v-if="
                checkExactOnePermissionExist(auth.user?.permissions || [], EPermission.USER_DELETE)
              "
              :is-loading="isLoading"
              :is-open="!!recordIds?.length"
              @click="triggerMultipleDeleteModal"
            />
          </Transition>
          <Button :href="ROUTE.$settings('/settings/users/create')" label="Create User">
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

      <FormFilterContainer class="mb-2.5">
        <template #start-position>
          <div class="flex items-center justify-between">
            <div class="div flex items-center gap-1">
              <TitleEdgeHighlighter />
              <FromTableSectionTitle
                class="pl-1"
                title="User List"
                subtitle="Control system access"
              />
            </div>

            <Pagination
              :is-loading="fetchingStatus == 'pending'"
              :page="page"
              :page-size="pageSize"
              :total="userList.meta?.total || 0"
              @page-change="(pValue) => (page = pValue)"
              @page-size-change="(psValue) => (pageSize = psValue)"
            />
          </div>
        </template>
        <template #end-position>
          <Filter
            field-display="Accessibility"
            default-lable="Filter restriction"
            :items="[
              { label: 'Banned', value: true },
              { label: 'Unbanned', value: false },
            ]"
            @select="(v) => (isBanned = v)"
          />
          <div class="h-5 w-px bg-gray-200/70" />
          <Filter
            field-display="Status"
            default-lable="Filter status"
            :items="[
              { label: 'Activation', value: 1 },
              { label: 'Deactivation', value: 0 },
            ]"
            @select="(v) => (status = v)"
          />
        </template>
      </FormFilterContainer>

      <div class="px-3 pb-3">
        <SmartTable
          :is-loading="fetchingStatus === 'pending'"
          :default-sort-field="'created_at'"
          :default-sort-order="'desc'"
          :default-sort-type="'date'"
          :sticky-field="'email'"
          :displayFields="displayFields"
          :column-fileds="columnFields"
          :is-allow-deletion="
            checkExactOnePermissionExist(auth.user?.permissions || [], EPermission.USER_DELETE)
          "
          :is-allow-modification="
            checkExactOnePermissionExist(auth.user?.permissions || [], EPermission.USER_UPDATE)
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
            email: {
              key: 'email',
              label: 'Email',
              type: String,
              width: 300,
              copied: true,
              sort: { sortType: 'string' },
              textHeaderClass: 'captalize text-white',
            },
            status: {
              key: 'status',
              label: 'Activation Mode',
              type: String,
              width: 160,
              selfRender: true,
              sort: { sortType: 'string' },
              textHeaderClass: 'captalize text-white',
              textClass: 'text-gray-300 font-normal',
            },
            isBanned: {
              key: 'isBanned',
              label: 'Accessibility',
              type: String,
              width: 150,
              selfRender: true,
              textHeaderClass: 'captalize text-white',
              textClass: 'text-gray-300 font-normal',
            },
            code: {
              key: 'code',
              label: 'Employee Code',
              type: String,
              width: 180,
              copied: true,
              textHeaderClass: 'captalize text-white',
              textClass: 'text-gray-300 font-normal',
            },
            role: {
              key: 'role',
              label: 'Role',
              type: String,
              width: 170,
              textHeaderClass: 'captalize text-white',
              textClass: 'text-gray-300 font-normal',
            },
            first_name: {
              key: 'first_name',
              label: 'First Name',
              type: String,
              width: 150,
              textHeaderClass: 'captalize text-white',
            },
            last_name: {
              key: 'last_name',
              label: 'Last Name',
              type: String,
              width: 150,
              textHeaderClass: 'captalize text-white',
            },
            bio: {
              key: 'bio',
              label: 'Bio',
              type: String,
              width: 180,
              textHeaderClass: 'captalize text-white',
              textClass: 'text-gray-300 font-normal',
            },
            created_at: {
              key: 'created_at',
              label: 'Created at',
              type: String,
              width: 280,
              copied: false,
              sort: { sortType: 'date' },
              textHeaderClass: 'captalize text-white',
              textClass: 'text-gray-300 font-normal',
            },
            created_by: {
              key: 'created_by',
              label: 'Created By',
              type: String,
              width: 180,
              textHeaderClass: 'captalize text-white',
              textClass: 'text-gray-300 font-normal',
            },
          }"
          :columnsData="userList?.data || []"
          @select="updateRecordIds"
          @edit="triggerNavigateToEditPage"
          @delete="triggerSingleDeleteModal"
        >
          <template #default="{ colField, colValue }">
            <div
              v-if="colField == 'status'"
              class="flex w-fit items-center gap-1.5 rounded-lg px-1.5"
            >
              <div
                class="relative size-4 rounded-full bg-green-400/20"
                :class="[{ 'bg-blue-400/20!': colValue == 'Deactivated' }]"
              >
                <div
                  class="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-green-500"
                  :class="[{ 'bg-blue-400!': colValue == 'Deactivated' }]"
                />
              </div>
              <span
                class="text-[13px] font-medium text-green-500"
                :class="[{ 'text-blue-400!': colValue == 'Deactivated' }]"
                >{{ colValue }}</span
              >
            </div>

            <div
              v-if="colField == 'isBanned'"
              class="flex w-fit items-center gap-2.5 rounded-lg px-3"
            >
              <div
                class="size-1.5 rounded-full bg-red-300"
                :class="[{ 'bg-blue-300!': colValue == 'Unbanned' }]"
              />
              <span
                class="text-[13px] font-medium text-red-500"
                :class="[{ 'text-blue-400!': colValue == 'Unbanned' }]"
                >{{ colValue }}</span
              >
            </div>
          </template>
        </SmartTable>
      </div>
    </div>
  </ClientOnly>
</template>
