<script setup lang="ts">
import { useCreateLineForm } from '~/composables/form/user/useCreateLineForm';
import IconBinding from '~~/public/icons/connect.svg';

useHead({
  title: 'Create Line',
});

definePageMeta({
  layout: 'admin',
});

const isLoading = ref(false);

const { $url } = useApiUrlBuilder();
const router = useRouter();

const { handleSubmit, clearForm, name, note, errors, isValidForm, isValidName, isValidNote } =
  useCreateLineForm();

const onSubmit = handleSubmit(async (formdata) => {
  writeAsyncWrapper({
    tryBlockHandler: async () => {
      isLoading.value = true;
      const res = await $fetch<IApiSingleResponse<any>>($url('/admin/lines'), {
        method: 'POST',
        body: {
          name: formdata.name,
          note: formdata.note,
        },
        credentials: 'include',
      });
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({ type: 'success', message: res?.message || 'Create line successfully.' });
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
            <BaseFieldSet label="Line Name" class="col-span-2" required>
              <BaseInput
                v-model="name"
                :disabled="isLoading"
                name="name"
                placeholder="Please Insert line name ..."
              />
              <BaseFieldErrorMessage :msg="errors?.name" />
            </BaseFieldSet>

            <BaseFieldSet label="Key Note" class="col-span-2" required>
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
                { label: 'Name', isValid: isValidName },
                { label: 'Note', isValid: isValidNote },
              ]"
            />
          </div>
        </div>
      </div>
    </form>
  </PageLayoutContainer>
</template>
