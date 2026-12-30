<script setup lang="ts">
import { useCreateProjectForm } from '~/composables/form/user/useCreateProjectForm';
import type { ICustomer } from '~/shared/types/api.interface';
import IconBinding from '~~/public/icons/connect.svg';

useHead({
  title: 'Create Project',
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
  customer_id,
  name,
  unit_per_hour,
  note,
  errors,
  isValidForm,
  isValidCustomer,
  isValidUph,
  isValidName,
  isValidNote,
} = useCreateProjectForm();

const { data: config } = await useCustomFetch<IApiCollectionResponse<ICustomer>>(
  '/admin/customers',
  { key: 'customers' },
);

const cusomters = computed(() => {
  const response = toValue(config)?.data;
  const cs = (response || []).map((c) => ({ label: c?.name || '', value: `${c?.id}` }));
  return cs;
});

const onSubmit = handleSubmit(async (formdata) => {
  writeAsyncWrapper({
    tryBlockHandler: async () => {
      isLoading.value = true;
      const res = await $fetch<IApiSingleResponse<any>>($url('/admin/projects'), {
        method: 'POST',
        body: {
          customer_id: formdata.customer_id,
          name: formdata.name,
          unit_per_hour: formdata.unit_per_hour,
          note: formdata.note,
        },
        credentials: 'include',
      });
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({ type: 'success', message: res?.message || 'Create project successfully.' });
      router.back();
    },
    finallyBlockHandler: () => {
      isLoading.value = false;
    },
  });
});
</script>

<template>
  <PageLayoutContainer page-label="Create Project" container-class="px-0! py-0! bg-transparent!">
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
        <FormTitleIntro title="Project Form" subtitle="View and control your project" />

        <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl">
          <div class="relative col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5 pl-5">
            <BaseFieldSet label="Project Name" class="col-span-1" required>
              <BaseInput
                v-model="name"
                :disabled="isLoading"
                name="name"
                placeholder="Please input project name ..."
              />
              <BaseFieldErrorMessage :msg="errors?.name" />
            </BaseFieldSet>

            <BaseFieldSet label="UPH" class="col-span-1" required>
              <BaseInput
                type="number"
                v-model="unit_per_hour"
                :disabled="isLoading"
                name="unit_per_hour"
                placeholder="Please input UPH ..."
              />
              <BaseFieldErrorMessage :msg="errors?.unit_per_hour" />
            </BaseFieldSet>

            <BaseFieldSet label="Note" class="col-span-2" required>
              <BaseTextArea
                v-model="note"
                :disabled="isLoading"
                name="note"
                placeholder="Please input note ..."
                :rows="5"
                :maxlength="500"
              />
              <BaseFieldErrorMessage :msg="errors?.note" />
            </BaseFieldSet>

            <BaseFieldSet label="Customer">
              <BaseSelect
                v-model="customer_id"
                name="customer_id"
                placeholder="Choose customer"
                :values="cusomters"
                enable-search
              />
              <BaseFieldErrorMessage :msg="errors?.customer_id" />
            </BaseFieldSet>
          </div>

          <div class="col-span-3 border-l border-gray-200 pt-4 pb-5">
            <RealtimieValidation
              :fields="[
                { label: 'Customer', isValid: isValidCustomer },
                { label: 'Name', isValid: isValidName },
                { label: 'UPH', isValid: isValidUph },
                { label: 'Note', isValid: isValidNote },
              ]"
            />
          </div>
        </div>
      </div>
    </form>
  </PageLayoutContainer>
</template>
