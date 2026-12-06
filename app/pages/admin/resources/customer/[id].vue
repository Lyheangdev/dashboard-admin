<script setup lang="ts">
import IconEdit from '~~/public/icons/animate-edit.svg';
import IconSave from '~~/public/icons/save.svg';
import IconLoader from '~~/public/icons/loader.svg';
import { useUpdateCustomerForm } from '~/composables/form/user/useUpdateCustomerForm';

useHead({
  title: 'Update Customer',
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
  name,
  description,
  errors,
  isDirtyForm,
  isValidName,
  isValidDescription,
} = useUpdateCustomerForm();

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
        $url(`/admin/customers/${route.params?.id}`),
        {
          method: 'PUT',
          body: {
            name: formdata.name,
            description: formdata.description,
          },
          credentials: 'include',
        },
      );
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({ type: 'success', message: res?.message || 'Update customer successfully.' });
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
  <PageLayoutContainer page-label="Update Customer" container-class="px-0! py-0! bg-transparent!">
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
                <span>Edit Customer</span>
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
            title="Update Customer Form"
            subtitle="Update some information of the customer"
          />

          <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl">
            <div class="relative col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5 pl-5">
              <BaseFieldSet label="Customer Name" class="col-span-2" required>
                <BaseInput
                  v-model="name"
                  :disabled="formState.isLoading || !formState.editable"
                  name="name"
                  placeholder="Please input customer name ..."
                />
                <BaseFieldErrorMessage :msg="errors?.name" />
              </BaseFieldSet>

              <BaseFieldSet label="Description" class="col-span-2" required>
                <BaseTextArea
                  v-model="description"
                  :disabled="formState.isLoading || !formState.editable"
                  name="description"
                  placeholder="Please input
                   description ..."
                  :rows="5"
                  :maxlength="500"
                />
                <BaseFieldErrorMessage :msg="errors?.description" />
              </BaseFieldSet>
            </div>

            <div class="col-span-3 border-l border-gray-100 pt-4 pb-5">
              <RealtimieValidation
                :fields="[
                  { label: 'Name', isValid: isValidName },
                  { label: 'Description', isValid: isValidDescription },
                ]"
              />
            </div>
          </div>
        </div>
      </form>
    </FormUnsaveChangeWrapper>
  </PageLayoutContainer>
</template>
