<script setup lang="ts">
import { useAddUserAccessibility } from '~/composables/form/user/useAddUserAccessibilty';
import type { IConfigUsersRoles } from '~/shared/types/api.interface';
import IconBinding from '~~/public/icons/connect.svg';

useHead({
  title: 'Create User',
});

definePageMeta({
  layout: 'admin',
});

const isLoading = ref(false);

const { $url } = useApiUrlBuilder();
const router = useRouter();

const {
  handleSubmit,
  clearForm,
  user_id,
  role_id,
  errors,
  isValidForm,
  isValidUserId,
  isValidRoleId,
} = useAddUserAccessibility();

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
    tryBlockHandler: async () => {
      const res = await $fetch<IApiSingleResponse<any>>($url('/admin/system-access'), {
        method: 'POST',
        body: { user_id: parseInt(formdata.user_id), role_id: parseInt(formdata.role_id) },
        credentials: 'include',
      });
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({ type: 'success', message: res?.message || 'User get linked successfully.' });
      router.back();
    },
    finallyBlockHandler: () => {
      isLoading.value = false;
    },
  });
});
</script>

<template>
  <PageLayoutContainer page-label="Create User" container-class="px-0! py-0! bg-transparent!">
    <form class="flex w-full! flex-col" @submit.prevent="onSubmit">
      <FormRequestHeader :isloading="isLoading" @clear="clearForm">
        <template #rigt-edge>
          <button
            :disabled="isLoading || !isValidForm"
            type="submit"
            class="flex w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-blue-400 px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          >
            <IconBinding class="size-3!" filled />
            <span>Bind Now</span>
          </button>
        </template>
      </FormRequestHeader>

      <div class="relative rounded-b-2xl bg-white">
        <FormTitleIntro
          title="User & Role Binding"
          subtitle="Attach a user to the role to access system"
        />
        <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl pl-5">
          <div class="col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5">
            <BaseFieldSet label="System User">
              <BaseSelect
                v-model="user_id"
                name="user_id"
                placeholder="Choose system user"
                :values="configUsersRoles.users"
                enable-search
              />
              <BaseFieldErrorMessage :msg="errors?.user_id" />
            </BaseFieldSet>

            <BaseFieldSet label="System Role">
              <BaseSelect
                v-model="role_id"
                name="role_id"
                placeholder="Choose system role"
                :values="configUsersRoles.roles"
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
  </PageLayoutContainer>
</template>
