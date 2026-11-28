<script setup lang="ts">
import IconEdit from '~~/public/icons/animate-edit.svg';
import IconSave from '~~/public/icons/save.svg';
import IconLoader from '~~/public/icons/loader.svg';

import type { IUser } from '~/shared/types/api.interface';
import { EUSER_STATUS } from '~/shared/utils/user.enum';
import { capitalize } from 'vue';
import { checkExactOnePermissionExist } from '~/shared/utils/authorities-helper';
import { EPermission } from '~/shared/utils/authorities.enum';

useHead({
  title: 'Create User',
});

definePageMeta({
  layout: 'admin',
});

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const { $url } = useApiUrlBuilder();

const formState = reactive({
  isLoading: false,
  editable: false,
  openModal: false,
  allowDirtyNavigation: false,
});

const { data: user, status } = useCustomFetch<IApiSingleResponse<IUser>>(
  `/admin/users/${Number(route.params?.id)}`,
  { key: `user-${route.params?.id}` },
);

const {
  bio,
  code,
  email,
  errors,
  first_name,
  isBanned,
  last_name,
  userStatus,
  isDirtyForm,
  isValidBanned,
  isValidBio,
  isValidCode,
  isValidEmail,
  isValidFirstname,
  isValidLastname,
  isValidStatus,
  handleSubmit,
  clearForm,
} = useUserUpdateForm(
  computed(() => user.value?.data),
  computed(() => status.value),
);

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
      const response = await $fetch<IApiSingleResponse<any>>(
        $url(`/admin/users/${Number(route?.params?.id)}`),
        {
          method: 'PUT',
          body: {
            first_name: formdata.first_name,
            last_name: formdata.last_name,
            bio: formdata.bio,
            code: formdata.code.toUpperCase(),
            email: formdata.email.toLowerCase(),
            isBanned: Boolean(formdata.isBanned),
            status: Number(formdata.status),
          },
          credentials: 'include',
        },
      );
      if (!response?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({
        type: 'success',
        message: response?.message || 'Update user successfully.',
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
  <PageLayoutContainer page-label="Update User" container-class="px-0! py-0! bg-transparent!">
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
          <FormTitleIntro title="Information Detail" :subtitle="capitalize(email || '')" />
          <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl pl-5">
            <div class="col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5">
              <BaseFieldSet label="First Name" :required="formState.editable">
                <BaseInput
                  :disabled="formState.isLoading || !formState.editable"
                  type="text"
                  v-model="first_name"
                  name="first_name"
                  placeholder="Please insert first name ..."
                />
                <BaseFieldErrorMessage :msg="errors?.first_name" />
              </BaseFieldSet>

              <BaseFieldSet label="Last Name" :required="formState.editable">
                <BaseInput
                  :disabled="formState.isLoading || !formState.editable"
                  name="last_name"
                  type="text"
                  v-model="last_name"
                  placeholder="Please insert last name ..."
                />
                <BaseFieldErrorMessage :msg="errors?.last_name" />
              </BaseFieldSet>

              <BaseFieldSet label="Email" :required="formState.editable">
                <BaseInput
                  :disabled="true"
                  type="text"
                  name="email"
                  v-model="email"
                  placeholder="Please insert email ..."
                />
                <BaseFieldErrorMessage :msg="errors?.email" />
              </BaseFieldSet>

              <BaseFieldSet label="Employee Code" :required="formState.editable">
                <BaseInput
                  :disabled="formState.isLoading || !formState.editable"
                  name="code"
                  type="text"
                  v-model="code"
                  placeholder="Please insert employee code ..."
                  input-class="uppercase"
                />
                <BaseFieldErrorMessage :msg="errors?.code" />
              </BaseFieldSet>

              <BaseFieldSet label="Biography" class="col-span-2" :required="formState.editable">
                <BaseTextArea
                  :disabled="formState.isLoading || !formState.editable"
                  name="bio"
                  v-model="bio"
                  placeholder="Please write biography ..."
                  :rows="5"
                  :maxlength="500"
                />
                <BaseFieldErrorMessage :msg="errors?.bio" />
              </BaseFieldSet>

              <BaseFieldSet
                v-if="
                  checkExactOnePermissionExist(
                    auth.user?.permissions || [],
                    EPermission.USER_UPDATE_STATUS,
                  )
                "
                label="Activation Mode?"
                class="col-span-1"
                :required="false"
                show-as-optional
              >
                <BaseRadioGroup
                  :disabled="formState.isLoading || !formState.editable"
                  v-model="userStatus"
                  :data="[
                    { label: 'Deactivate', value: EUSER_STATUS.INACTIVE },
                    { label: 'Activate', value: EUSER_STATUS.ACTIVE },
                  ]"
                />
              </BaseFieldSet>

              <BaseFieldSet
                v-if="
                  checkExactOnePermissionExist(auth.user?.permissions || [], EPermission.USER_BAN)
                "
                label="Ban accessiblity?"
                class="col-span-1"
                :required="false"
                show-as-optional
              >
                <BaseSwitch
                  :disabled="formState.isLoading || !formState.editable"
                  v-model="isBanned"
                />
              </BaseFieldSet>
            </div>
            <div class="col-span-3 border-l border-gray-100 pt-4 pb-5">
              <RealtimieValidation
                :fields="[
                  { label: 'First Name', isValid: isValidFirstname },
                  { label: 'Last Name', isValid: isValidLastname },
                  { label: 'Email', isValid: isValidEmail },
                  { label: 'Code', isValid: isValidCode },
                  { label: 'Bio', isValid: isValidBio },
                  { label: 'Status', isValid: isValidStatus },
                  { label: 'isBanned', isValid: isValidBanned },
                ]"
              />
            </div>
          </div>
        </div>
      </form>
    </FormUnsaveChangeWrapper>
  </PageLayoutContainer>
</template>
