<script setup lang="ts">
import { useCreateLineOwnerForm } from '~/composables/form/user/useCreateLineOwnerForm';
import type { ILineProcess, IUser } from '~/shared/types/api.interface';
import IconBinding from '~~/public/icons/connect.svg';

useHead({
  title: 'Create Line Owner',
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
  lineProcessId,
  ownerId,
  remark,
  errors,
  isValidForm,
  isValidLine,
  isValidOwner,
  isValidRemark,
} = useCreateLineOwnerForm();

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
    tryBlockHandler: async () => {
      isLoading.value = true;
      const res = await $fetch<IApiSingleResponse<any>>($url('/admin/line-owners'), {
        method: 'POST',
        body: {
          line_process_id: parseInt(formdata.line_process_id),
          owner_id: parseInt(formdata.owner_id),
          remark: formdata.remark,
        },
        credentials: 'include',
      });
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({ type: 'success', message: res?.message || 'Create line owner successfully.' });
      router.back();
    },
    finallyBlockHandler: () => {
      isLoading.value = false;
    },
  });
});
</script>

<template>
  <PageLayoutContainer page-label="Create Line Owner" container-class="px-0! py-0! bg-transparent!">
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
        <FormTitleIntro title="Line Owner Form" subtitle="View and control your line owner" />

        <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl">
          <div class="relative col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5 pl-5">
            <BaseFieldSet label="Line">
              <BaseSelect
                v-model="lineProcessId"
                name="lineProcessId"
                placeholder="Choose Line"
                :values="lines"
                enable-search
              />
              <BaseFieldErrorMessage :msg="errors?.line_process_id" />
            </BaseFieldSet>

            <BaseFieldSet label="Owner">
              <BaseSelect
                v-model="ownerId"
                name="ownerId"
                placeholder="Choose Owner"
                :values="owners"
                enable-search
              />
              <BaseFieldErrorMessage :msg="errors?.owner_id" />
            </BaseFieldSet>

            <BaseFieldSet label="Remark" class="col-span-2" required>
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
                { label: 'Owner', isValid: isValidOwner },
                { label: 'Remark', isValid: isValidRemark },
              ]"
            />
          </div>
        </div>
      </div>
    </form>
  </PageLayoutContainer>
</template>
