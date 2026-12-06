<script setup lang="ts">
import IconEdit from '~~/public/icons/animate-edit.svg';
import IconSave from '~~/public/icons/save.svg';
import IconLoader from '~~/public/icons/loader.svg';
import { useUpdateLineProcessForm } from '~/composables/form/user/updateLineProcessForm';
import type { ILine, IProcess } from '~/shared/types/api.interface';

useHead({
  title: 'Update Line Process',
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
  line_id,
  process_id,
  status,
  remark,
  errors,
  isDirtyForm,
  isValidLine,
  isValidProcess,
  isValidStatus,
  isValidRemark,
} = useUpdateLineProcessForm();

const { data: configLines } = await useCustomFetch<IApiCollectionResponse<ILine>>('/admin/lines', {
  key: 'lines',
});

const { data: configProcess } = await useCustomFetch<IApiCollectionResponse<IProcess>>(
  '/admin/processes',
  {
    key: 'processes',
  },
);

const lines = computed(() => {
  const response = toValue(configLines)?.data;
  return (response || []).map((x) => ({ label: x?.name || '', value: `${x?.id}` }));
});

const processes = computed(() => {
  const response = toValue(configProcess)?.data;
  return (response || []).map((p) => ({ label: p?.process || '', value: `${p?.id}` }));
});

const statuses = computed(() => {
  return [
    { label: 'Running', value: '1' },
    { label: 'Stopped', value: '2' },
    { label: 'Cut Off', value: '3' },
  ];
});

const onSubmit = handleSubmit(async (formdata) => {
  console.log(formdata);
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
        $url(`/admin/line-processes/${route.params?.id}`),
        {
          method: 'PUT',
          body: {
            process_id: parseInt(formdata.process_id),
            line_id: parseInt(formdata.line_id),
            status: parseInt(formdata.status),
            remark: formdata.remark,
          },
          credentials: 'include',
        },
      );
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({ type: 'success', message: res?.message || 'Update line process successfully.' });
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
    page-label="Update Line Process"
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
                <span>Edit Line Process</span>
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
            title="Update Line Process Form"
            subtitle="Update some information of the line process"
          />

          <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl">
            <div class="relative col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5 pl-5">
              <BaseFieldSet label="Line" required class="col-span-1">
                <BaseSelect
                  v-model="line_id"
                  :disabled="formState.isLoading || !formState.editable"
                  name="line_id"
                  placeholder="Choose Line"
                  :values="lines"
                />
                <BaseFieldErrorMessage :msg="errors?.line_id" />
              </BaseFieldSet>

              <BaseFieldSet label="Process" required class="col-span-1">
                <BaseSelect
                  v-model="process_id"
                  :disabled="formState.isLoading || !formState.editable"
                  name="process_id"
                  placeholder="Choose Process"
                  :values="processes"
                />
                <BaseFieldErrorMessage :msg="errors?.line_id" />
              </BaseFieldSet>

              <BaseFieldSet label="Status" required class="col-span-2">
                <BaseSelect
                  v-model="status"
                  :disabled="formState.isLoading || !formState.editable"
                  name="status"
                  placeholder="Choose Status"
                  :values="statuses"
                />
                <BaseFieldErrorMessage :msg="errors?.status" />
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
                  { label: 'Process', isValid: isValidProcess },
                  { label: 'Status', isValid: isValidStatus },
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
