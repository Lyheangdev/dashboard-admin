<script setup lang="ts">
import IconEdit from '~~/public/icons/animate-edit.svg';
import IconSave from '~~/public/icons/save.svg';
import IconLoader from '~~/public/icons/loader.svg';
import { useUpdateLineOwnerForm } from '~/composables/form/user/useUpdateLineOwnerForm';
import type { ILineProcess, IUser } from '~/shared/types/api.interface';

useHead({
  title: 'Update Line Owner',
});

definePageMeta({
  layout: 'admin',
});

const { $url } = useApiUrlBuilder();
const router = useRouter();
const route = useRoute();

const formState = reactive({
  isLoading: false,
  editable: false,
  openModal: false,
  allowDirtyNavigation: false,
});

const {
  handleSubmit,
  clearForm,
  lineProcessId,
  ownerId,
  remark,
  errors,
  isDirtyForm,
  isValidLine,
  isValidOwner,
  isValidRemark,
} = useUpdateLineOwnerForm();

const { data: configLineProcesses } = await useCustomFetch<IApiCollectionResponse<ILineProcess>>(
  '/admin/line-processes',
  { key: 'line-processes' },
);

const { data: configOwners } = await useCustomFetch<IApiCollectionResponse<IUser>>('/admin/users', {
  key: 'owners',
});

const lines = computed(() => {
  const response = toValue(configLineProcesses)?.data;
  return (response || []).map((x) => ({
    label: `${x?.process?.process} ${x?.line?.name}` || '',
    value: `${x?.id}`,
  }));
});

const owners = computed(() => {
  const response = toValue(configOwners)?.data;
  return (response || []).map((x) => ({ label: x?.email || '', value: `${x?.id}` }));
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
      const res = await $fetch<IApiSingleResponse<any>>(
        $url(`/admin/line-owners/${route.params?.id}`),
        {
          method: 'PUT',
          body: {
            line_process_id: parseInt(formdata.line_process_id),
            owner_id: parseInt(formdata.owner_id),
            remark: formdata.remark,
          },
          credentials: 'include',
        },
      );
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({ type: 'success', message: res?.message || 'Update line owner successfully.' });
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
  <PageLayoutContainer page-label="Update Line Owner" container-class="px-0! py-0! bg-transparent!">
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
                <span>Edit Line Owner</span>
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
            title="Line Owner Form"
            subtitle="Update some information of the line owner"
          />

          <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl">
            <div class="relative col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5 pl-5">
              <BaseFieldSet label="Line" required>
                <BaseSelect
                  v-model="lineProcessId"
                  name="lineProcessId"
                  placeholder="Choose Line"
                  :disabled="formState.isLoading || !formState.editable"
                  :values="lines"
                  enable-search
                />
                <BaseFieldErrorMessage :msg="errors?.line_process_id" />
              </BaseFieldSet>

              <BaseFieldSet label="Owner" required>
                <BaseSelect
                  v-model="ownerId"
                  name="ownerId"
                  placeholder="Choose Owner"
                  :disabled="formState.isLoading || !formState.editable"
                  :values="owners"
                  enable-search
                />
                <BaseFieldErrorMessage :msg="errors?.owner_id" />
              </BaseFieldSet>

              <BaseFieldSet label="Remark" class="col-span-2" show-as-optional>
                <BaseTextArea
                  v-model="remark"
                  :disabled="formState.isLoading || !formState.editable"
                  name="remark"
                  placeholder="Please input remark ..."
                  :rows="5"
                  :maxlength="500"
                />
                <BaseFieldErrorMessage :msg="errors?.remark" />
              </BaseFieldSet>
            </div>

            <div class="col-span-3 border-l border-gray-100 pt-4 pb-5">
              <RealtimieValidation
                :fields="[
                  { label: 'Line', isValid: isValidLine },
                  { label: 'Owner', isValid: isValidOwner },
                  { label: 'Remark', isValid: isValidRemark },
                ]"
              />
            </div>
          </div>
        </div>
      </form>
    </FormUnsaveChangeWrapper>
  </PageLayoutContainer>
</template>
