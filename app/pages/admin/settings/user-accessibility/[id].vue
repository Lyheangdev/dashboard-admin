<script setup lang="ts">
import { useUpdateUserAccessibility } from '~/composables/form/user/useUpdateUserAccessibility';
import type { IConfigUsersRoles } from '~/shared/types/api.interface';
import IconEdit from '~~/public/icons/animate-edit.svg';
import IconSave from '~~/public/icons/save.svg';
import IconLoader from '~~/public/icons/loader.svg';

useHead({
  title: 'Update User Access',
});

definePageMeta({
  layout: 'admin',
});

const { $url } = useApiUrlBuilder();
const router = useRouter();

const formState = reactive({
  isLoading: false,
  editable: false,
  openModal: false,
  allowDirtyNavigation: false,
});

const {
  handleSubmit,
  clearForm,
  user_id,
  role_id,
  errors,
  isDirtyForm,
  isValidUserId,
  isValidRoleId,
} = useUpdateUserAccessibility();

const { data: config } = await useCustomFetch<IApiSingleResponse<IConfigUsersRoles>>(
  '/admin/roles/config',
  { key: 'config-users-roles' },
);

const configUsersRoles = computed(() => {
  const response = toValue(config)?.data;
  const users = (response?.users || []).map((u) => ({ label: u?.email, value: `${u?.id}` }));
  const roles = (response?.roles || []).map((r) => ({ label: r?.role, value: `${r?.id}` }));
  return { users, roles };
});

const onSubmit = handleSubmit(async (formdata) => {
  writeAsyncWrapper({
    beginBlockHandler: () => {
      formState.allowDirtyNavigation = true;
      if (!isDirtyForm.value) {
        formState.editable = false;
        return false; //-- stop execution from the current block
      }
      formState.isLoading = true;
      return true;
    },
    tryBlockHandler: async () => {
      const res = await $fetch<IApiSingleResponse<any>>($url('/admin/system-access'), {
        method: 'PUT',
        body: { user_id: parseInt(formdata.user_id), role_id: parseInt(formdata.role_id) },
        credentials: 'include',
      });
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({
        type: 'success',
        message: res?.message || 'Update user link to the new role successfully.',
      });
      router.back();
    },
    finallyBlockHandler: () => {
      formState.editable = false;
      formState.openModal = false;
      formState.isLoading = false;
    },
  });
});

const saveChanged = async () => {
  await onSubmit();
};

const unsaveChanged = () => {
  formState.openModal = false;
  formState.allowDirtyNavigation = true;
  router.back();
};
</script>

<template>
  <PageLayoutContainer
    page-label="Update User Access"
    container-class="px-0! py-0! bg-transparent!"
  >
    <FormUnsaveChangeWrapper
      :is-loading="formState.isLoading"
      :isFormDirty="isDirtyForm"
      :allowDirtyNavigation="formState.allowDirtyNavigation"
      :openModal="formState.openModal"
      @save-changed="saveChanged"
      @unsave-changed="unsaveChanged"
      @show-modal="(open) => (formState.openModal = open)"
    >
      <form class="flex w-full! flex-col" @submit.prevent="onSubmit">
        <FormRequestHeader :isloading="formState.isLoading" @clear="clearForm" hide-clear-button>
          <template #rigt-edge>
            <div class="flex items-center gap-2.5">
              <button
                v-if="!formState.editable"
                @click.stop="formState.editable = true"
                :disabled="formState.isLoading"
                type="button"
                class="flex w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-blue-400 px-4 py-2 text-sm text-white"
              >
                <IconEdit class="size-4!" filled />
                <span>Edit User</span>
              </button>
              <button
                v-else
                :disabled="formState.isLoading"
                type="submit"
                class="flex w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-blue-400 px-4 py-2 text-sm text-white"
              >
                <IconLoader v-if="formState.isLoading" class="size-4! animate-spin" filled />
                <IconSave v-else class="size-4!" filled />
                <span>Save Change</span>
              </button>
            </div>
          </template>
        </FormRequestHeader>

        <div class="relative rounded-b-2xl bg-white">
          <FormTitleIntro
            title="User & Role Binding"
            subtitle="Update a user to the role to access system"
          />
          <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl pl-5">
            <div class="col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5">
              <BaseFieldSet label="System User" :required="formState.editable">
                <BaseSelect
                  v-model="user_id"
                  name="user_id"
                  placeholder="Choose system user"
                  :values="configUsersRoles.users"
                  :disabled="formState.isLoading || !formState.editable"
                />
                <BaseFieldErrorMessage :msg="errors?.user_id" />
              </BaseFieldSet>

              <BaseFieldSet label="System Role" :required="formState.editable">
                <BaseSelect
                  v-model="role_id"
                  name="role_id"
                  placeholder="Choose system role"
                  :values="configUsersRoles.roles"
                  :disabled="formState.isLoading || !formState.editable"
                />
                <BaseFieldErrorMessage :msg="errors?.role_id" />
              </BaseFieldSet>
            </div>

            <div class="col-span-3 border-l border-gray-100 pt-4 pb-5">
              <RealtimieValidation
                :fields="[
                  { label: 'System User', isValid: isValidUserId },
                  { label: 'System Role', isValid: isValidRoleId },
                ]"
              />
            </div>
          </div>
        </div>
      </form>
    </FormUnsaveChangeWrapper>
  </PageLayoutContainer>
</template>
