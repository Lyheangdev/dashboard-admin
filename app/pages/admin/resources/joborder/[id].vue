<script setup lang="ts">
import IconEdit from '~~/public/icons/animate-edit.svg';
import IconSave from '~~/public/icons/save.svg';
import IconLoader from '~~/public/icons/loader.svg';
import type { IWorkorder } from '~/shared/types/api.interface';
import { useUpdateJoborderForm } from '~/composables/form/user/useUpdateJoborderForm';

useHead({
  title: 'Update Joborder',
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
  workorder_id,
  code,
  status,
  note,
  errors,
  isDirtyForm,
  isValidCode,
  isValidNote,
  isValidWorkorder,
  isValidStatus,
} = useUpdateJoborderForm();

const { data: configWorkorders } = await useCustomFetch<IApiCollectionResponse<IWorkorder>>(
  '/admin/workorders',
  { key: 'workorders' },
);

const workorders = computed(() => {
  const response = toValue(configWorkorders)?.data;
  return (response || []).map((x) => ({ label: x?.code || '', value: `${x?.id}` }));
});

const statuses = computed(() => {
  return [
    { label: 'Running', value: '1' },
    { label: 'Stopped', value: '2' },
  ];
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
        $url(`/admin/joborders/${route.params?.id}`),
        {
          method: 'PUT',
          body: {
            workorder_id: parseInt(formdata.workorder_id),
            code: formdata.code || '',
            status: parseInt(formdata.status),
            note: formdata.note || '',
          },
          credentials: 'include',
        },
      );
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({ type: 'success', message: res?.message || 'Update joborder successfully.' });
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
  <PageLayoutContainer page-label="Update Joborder" container-class="px-0! py-0! bg-transparent!">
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
                <span>Edit Joborder</span>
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
            title="Update Joborder Form"
            subtitle="Update some information of the joborder"
          />

          <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl">
            <div class="relative col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5 pl-5">
              <BaseFieldSet label="Workorder" required class="col-span-1">
                <BaseSelect
                  v-model="workorder_id"
                  name="workorder_id"
                  :disabled="formState.isLoading || !formState.editable"
                  placeholder="Choose Workorder"
                  :values="workorders"
                />
                <BaseFieldErrorMessage :msg="errors?.workorder_id" />
              </BaseFieldSet>

              <BaseFieldSet label="Status" required class="col-span-1">
                <BaseSelect
                  v-model="status"
                  :disabled="formState.isLoading || !formState.editable"
                  name="status"
                  placeholder="Choose Status"
                  :values="statuses"
                />
                <BaseFieldErrorMessage :msg="errors?.status" />
              </BaseFieldSet>

              <BaseFieldSet label="Joborder Code" class="col-span-2" required>
                <BaseInput
                  v-model="code"
                  :disabled="formState.isLoading || !formState.editable"
                  name="code"
                  placeholder="Please input joborder ƒname ..."
                />
                <BaseFieldErrorMessage :msg="errors?.code" />
              </BaseFieldSet>

              <BaseFieldSet label="Key Note" class="col-span-2" show-as-optional>
                <BaseTextArea
                  v-model="note"
                  :disabled="formState.isLoading || !formState.editable"
                  name="note"
                  placeholder="Please input key note ..."
                  :rows="5"
                  :maxlength="500"
                />
                <BaseFieldErrorMessage :msg="errors?.note" />
              </BaseFieldSet>
            </div>

            <div class="col-span-3 border-l border-gray-100 pt-4 pb-5">
              <RealtimieValidation
                :fields="[
                  { label: 'Workorder', isValid: isValidWorkorder },
                  { label: 'Status', isValid: isValidStatus },
                  { label: 'Code', isValid: isValidCode },
                  { label: 'Key Note', isValid: isValidNote },
                ]"
              />
            </div>
          </div>
        </div>
      </form>
    </FormUnsaveChangeWrapper>
  </PageLayoutContainer>
</template>
