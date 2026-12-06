<script setup lang="ts">
import { useCreateLineProcessForm } from '~/composables/form/user/useCreateLineProcessForm';
import type { ILine, IProcess } from '~/shared/types/api.interface';
import IconBinding from '~~/public/icons/connect.svg';

useHead({
  title: 'Create Line Process',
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
  line_id,
  process_id,
  status,
  remark,
  errors,
  isValidForm,
  isValidLine,
  isValidProcess,
  isValidStatus,
  isValidRemark,
} = useCreateLineProcessForm();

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
  writeAsyncWrapper({
    tryBlockHandler: async () => {
      isLoading.value = true;
      const res = await $fetch<IApiSingleResponse<any>>($url('/admin/line-processes'), {
        method: 'POST',
        body: {
          process_id: parseInt(formdata.process_id),
          line_id: parseInt(formdata.line_id),
          status: parseInt(formdata.status),
          remark: formdata.remark,
        },
        credentials: 'include',
      });
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({ type: 'success', message: res?.message || 'Create line process successfully.' });
      router.back();
    },
    finallyBlockHandler: () => {
      isLoading.value = false;
    },
  });
});
</script>

<template>
  <PageLayoutContainer page-label="Create Line" container-class="px-0! py-0! bg-transparent!">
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
        <FormTitleIntro title="Create Line Form" subtitle="View and control your line" />

        <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl">
          <div class="relative col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5 pl-5">
            <BaseFieldSet label="Line" required class="col-span-1">
              <BaseSelect
                v-model="line_id"
                name="line_id"
                placeholder="Choose Line"
                :values="lines"
              />
              <BaseFieldErrorMessage :msg="errors?.line_id" />
            </BaseFieldSet>

            <BaseFieldSet label="Process" required class="col-span-1">
              <BaseSelect
                v-model="process_id"
                name="process_id"
                placeholder="Choose Process"
                :values="processes"
              />
              <BaseFieldErrorMessage :msg="errors?.line_id" />
            </BaseFieldSet>

            <BaseFieldSet label="Status" required class="col-span-2">
              <BaseSelect
                v-model="status"
                name="status"
                placeholder="Choose Status"
                :values="statuses"
              />
              <BaseFieldErrorMessage :msg="errors?.status" />
            </BaseFieldSet>

            <BaseFieldSet label="Remark" class="col-span-2" show-as-optional>
              <BaseTextArea
                v-model="remark"
                :disabled="isLoading"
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
  </PageLayoutContainer>
</template>
