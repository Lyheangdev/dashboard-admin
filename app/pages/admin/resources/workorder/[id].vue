<script setup lang="ts">
import IconEdit from '~~/public/icons/animate-edit.svg';
import IconSave from '~~/public/icons/save.svg';
import IconLoader from '~~/public/icons/loader.svg';
import type { IProject } from '~/shared/types/api.interface';
import { useUpdateWorkorderForm } from '~/composables/form/user/useUpdateWorkorderForm';
import { workorderStatusOptions } from '~/shared/utils/prod-status-helper';

useHead({
  title: 'Update Workorder',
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
  project_id,
  code,
  status,
  qty,
  note,
  errors,
  isDirtyForm,
  isValidCode,
  isValidNote,
  isValidProject,
  isValidQty,
  isValidStatus,
} = useUpdateWorkorderForm();

const { data: configProjects } = await useCustomFetch<IApiCollectionResponse<IProject>>(
  '/admin/projects',
  { key: 'projects' },
);

const projects = computed(() => {
  const response = toValue(configProjects)?.data;
  return (response || []).map((x) => ({ label: x?.name || '', value: `${x?.id}` }));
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
        $url(`/admin/workorders/${route.params?.id}`),
        {
          method: 'PUT',
          body: {
            project_id: parseInt(formdata.project_id),
            code: formdata.code || '',
            qty: formdata.qty,
            status: parseInt(formdata.status),
            note: formdata.note || '',
          },
          credentials: 'include',
        },
      );
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({ type: 'success', message: res?.message || 'Update workorder successfully.' });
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
  <PageLayoutContainer page-label="Update Workorder" container-class="px-0! py-0! bg-transparent!">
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
                <span>Edit Workorder</span>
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
            title="Workorder Form"
            subtitle="Update some information of the workorder"
          />

          <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl">
            <div class="relative col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5 pl-5">
              <BaseFieldSet label="Project" required class="col-span-1">
                <BaseSelect
                  v-model="project_id"
                  :disabled="formState.isLoading || !formState.editable"
                  name="line_id"
                  placeholder="Choose Project"
                  :values="projects"
                  enable-search
                />
                <BaseFieldErrorMessage :msg="errors?.project_id" />
              </BaseFieldSet>

              <BaseFieldSet label="Status" required class="col-span-1">
                <BaseSelect
                  v-model="status"
                  :disabled="formState.isLoading || !formState.editable"
                  name="status"
                  placeholder="Choose Status"
                  :values="workorderStatusOptions"
                />
                <BaseFieldErrorMessage :msg="errors?.status" />
              </BaseFieldSet>

              <BaseFieldSet label="Workorder Code" class="col-span-1" required>
                <BaseInput
                  v-model="code"
                  :disabled="formState.isLoading || !formState.editable"
                  name="code"
                  placeholder="Please input workorder name ..."
                />
                <BaseFieldErrorMessage :msg="errors?.code" />
              </BaseFieldSet>

              <BaseFieldSet label="Joborder Qty" class="col-span-1" required>
                <BaseInput
                  type="number"
                  v-model="qty"
                  :min="0"
                  :max="10000000"
                  :disabled="formState.isLoading || !formState.editable"
                  name="qty"
                  placeholder="Please joborder Qty ..."
                />
                <BaseFieldErrorMessage :msg="errors?.qty" />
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

            <div class="col-span-3 border-l border-gray-200 pt-4 pb-5">
              <RealtimieValidation
                :fields="[
                  { label: 'Project', isValid: isValidProject },
                  { label: 'Status', isValid: isValidStatus },
                  { label: 'Code', isValid: isValidCode },
                  { label: 'Joborder Qty', isValid: isValidQty },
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
