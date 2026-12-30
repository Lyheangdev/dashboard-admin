<script setup lang="ts">
import { useCreateWorkorderForm } from '~/composables/form/user/useCreateWorkorderForm';
import type { IProject } from '~/shared/types/api.interface';
import { workorderStatusOptions } from '~/shared/utils/prod-status-helper';
import IconBinding from '~~/public/icons/connect.svg';

useHead({
  title: 'Create Workorder',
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
  project_id,
  code,
  status,
  note,
  qty,
  errors,
  isValidForm,
  isValidCode,
  isValidProject,
  isValidStatus,
  isValidQty,
  isValidNote,
} = useCreateWorkorderForm();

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
    tryBlockHandler: async () => {
      isLoading.value = true;
      const res = await $fetch<IApiSingleResponse<any>>($url('/admin/workorders'), {
        method: 'POST',
        body: {
          project_id: parseInt(formdata.project_id),
          code: formdata.code || '',
          status: parseInt(formdata.status),
          qty: formdata.qty,
          note: formdata.note || '',
        },
        credentials: 'include',
      });
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({ type: 'success', message: res?.message || 'Create workorder successfully.' });
      router.back();
    },
    finallyBlockHandler: () => {
      isLoading.value = false;
    },
  });
});
</script>

<template>
  <PageLayoutContainer page-label="Create Workorder" container-class="px-0! py-0! bg-transparent!">
    <form class="flex w-full! flex-col" @submit.prevent="onSubmit">
      <FormRequestHeader :isloading="isLoading" @clear="clearForm">
        <template #rigt-edge>
          <button
            :disabled="isLoading || !isValidForm"
            type="submit"
            class="flex w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-blue-400 px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          >
            <IconBinding class="size-3!" filled />
            <span>Create Now</span>
          </button>
        </template>
      </FormRequestHeader>

      <div class="relative rounded-b-2xl bg-white">
        <FormTitleIntro title="Workorder Form" subtitle="View and control your workorder" />

        <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl">
          <div class="relative col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5 pl-5">
            <BaseFieldSet label="Project" required class="col-span-1">
              <BaseSelect
                v-model="project_id"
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
                name="status"
                placeholder="Choose Status"
                :values="workorderStatusOptions"
              />
              <BaseFieldErrorMessage :msg="errors?.status" />
            </BaseFieldSet>

            <BaseFieldSet label="Workorder Code" class="col-span-1" required>
              <BaseInput
                v-model="code"
                :disabled="isLoading"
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
                :disabled="isLoading"
                name="qty"
                placeholder="Please joborder Qty ..."
              />
              <BaseFieldErrorMessage :msg="errors?.qty" />
            </BaseFieldSet>

            <BaseFieldSet label="Key Note" class="col-span-2" show-as-optional>
              <BaseTextArea
                v-model="note"
                :disabled="isLoading"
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
  </PageLayoutContainer>
</template>
