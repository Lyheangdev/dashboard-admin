<script setup lang="ts">
import { useCreateLocationForm } from '~/composables/form/user/useCreateLocationForm';
import IconBinding from '~~/public/icons/connect.svg';

useHead({
  title: 'Create Location',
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
  location,
  remark,
  errors,
  isValidForm,
  isValidLocation,
  isValidRemark,
} = useCreateLocationForm();

const onSubmit = handleSubmit(async (formdata) => {
  writeAsyncWrapper({
    tryBlockHandler: async () => {
      isLoading.value = true;
      const res = await $fetch<IApiSingleResponse<any>>($url('/admin/locations'), {
        method: 'POST',
        body: {
          location: formdata.location,
          remark: formdata.remark,
        },
        credentials: 'include',
      });
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({ type: 'success', message: res?.message || 'Create location successfully.' });
      router.back();
    },
    finallyBlockHandler: () => {
      isLoading.value = false;
    },
  });
});
</script>

<template>
  <PageLayoutContainer page-label="Create Location" container-class="px-0! py-0! bg-transparent!">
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
        <FormTitleIntro title="Create Location Form" subtitle="View and control your location" />

        <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl">
          <div class="relative col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5 pl-5">
            <BaseFieldSet label="Location" class="col-span-2" required>
              <BaseInput
                v-model="location"
                :disabled="isLoading"
                name="location"
                placeholder="Please input location ..."
              />
              <BaseFieldErrorMessage :msg="errors?.location" />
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
                { label: 'Location', isValid: isValidLocation },
                { label: 'Remark', isValid: isValidRemark },
              ]"
            />
          </div>
        </div>
      </div>
    </form>
  </PageLayoutContainer>
</template>
