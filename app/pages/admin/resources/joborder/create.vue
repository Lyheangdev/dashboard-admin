<script setup lang="ts">
import { useCreateJoborderForm } from '~/composables/form/user/useCreateJoborderForm';
import type { IProject, IWorkorder } from '~/shared/types/api.interface';
import IconBinding from '~~/public/icons/connect.svg';

useHead({
  title: 'Create Joborder',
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
  workorder_id,
  code,
  status,
  note,
  errors,
  isValidForm,
  isValidCode,
  isValidWorkorder,
  isValidStatus,
  isValidNote,
} = useCreateJoborderForm();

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
    tryBlockHandler: async () => {
      isLoading.value = true;
      const res = await $fetch<IApiSingleResponse<any>>($url('/admin/joborders'), {
        method: 'POST',
        body: {
          workorder_id: parseInt(formdata.workorder_id),
          code: formdata.code || '',
          status: parseInt(formdata.status),
          note: formdata.note || '',
        },
        credentials: 'include',
      });
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({ type: 'success', message: res?.message || 'Create joborder successfully.' });
      router.back();
    },
    finallyBlockHandler: () => {
      isLoading.value = false;
    },
  });
});
</script>

<template>
  <PageLayoutContainer page-label="Create joborder" container-class="px-0! py-0! bg-transparent!">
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
        <FormTitleIntro title="Create Joborder Form" subtitle="View and control your joborder" />

        <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl">
          <div class="relative col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5 pl-5">
            <BaseFieldSet label="Workorder" required class="col-span-1">
              <BaseSelect
                v-model="workorder_id"
                name="workorder_id"
                placeholder="Choose Workorder"
                :values="workorders"
              />
              <BaseFieldErrorMessage :msg="errors?.workorder_id" />
            </BaseFieldSet>

            <BaseFieldSet label="Status" required class="col-span-1">
              <BaseSelect
                v-model="status"
                name="status"
                placeholder="Choose Status"
                :values="statuses"
              />
              <BaseFieldErrorMessage :msg="errors?.status" />
            </BaseFieldSet>

            <BaseFieldSet label="Joborder Code" class="col-span-2" required>
              <BaseInput
                v-model="code"
                :disabled="isLoading"
                name="code"
                placeholder="Please input joborder ƒname ..."
              />
              <BaseFieldErrorMessage :msg="errors?.code" />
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
  </PageLayoutContainer>
</template>
