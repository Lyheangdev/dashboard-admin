<script setup lang="ts">
import IconEdit from '~~/public/icons/animate-edit.svg';
import IconSave from '~~/public/icons/save.svg';
import IconLoader from '~~/public/icons/loader.svg';
import { useUpdateProjectForm } from '~/composables/form/user/useUpdateProjectForm';
import type { ICustomer } from '~/shared/types/api.interface';

useHead({
  title: 'Update Project',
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
  customer_id,
  name,
  unit_per_hour,
  note,
  errors,
  isDirtyForm,
  isValidCustomer,
  isValidUph,
  isValidName,
  isValidNote,
} = useUpdateProjectForm();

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
        $url(`/admin/projects/${route.params?.id}`),
        {
          method: 'PUT',
          body: {
            customer_id: parseInt(formdata.customer_id),
            name: formdata.name,
            unit_per_hour: Number(formdata.unit_per_hour),
            note: formdata.note,
          },
          credentials: 'include',
        },
      );
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({ type: 'success', message: res?.message || 'Update project successfully.' });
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
  <PageLayoutContainer page-label="Update Project" container-class="px-0! py-0! bg-transparent!">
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
                <span>Edit Project</span>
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
          <FormTitleIntro title="Project Form" subtitle="Update some information of the project" />

          <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl">
            <div class="relative col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5 pl-5">
              <BaseFieldSet label="Project Name" class="col-span-1" required>
                <BaseInput
                  v-model="name"
                  :disabled="formState.isLoading || !formState.editable"
                  name="role"
                  placeholder="Please insert project name ..."
                />
                <BaseFieldErrorMessage :msg="errors?.name" />
              </BaseFieldSet>

              <BaseFieldSet label="UPH" class="col-span-1" required>
                <BaseInput
                  type="number"
                  v-model="unit_per_hour"
                  :disabled="formState.isLoading || !formState.editable"
                  name="unit_per_hour"
                  placeholder="Please input UPH ..."
                />
                <BaseFieldErrorMessage :msg="errors?.unit_per_hour" />
              </BaseFieldSet>

              <BaseFieldSet label="Note" class="col-span-2" required>
                <BaseTextArea
                  v-model="note"
                  :disabled="formState.isLoading || !formState.editable"
                  name="remark"
                  placeholder="Please insert note ..."
                  :rows="5"
                  :maxlength="500"
                />
                <BaseFieldErrorMessage :msg="errors?.note" />
              </BaseFieldSet>

              <BaseFieldSet label="Customer">
                <BaseSelect
                  v-model="customer_id"
                  :disabled="formState.isLoading || !formState.editable"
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
    </FormUnsaveChangeWrapper>
  </PageLayoutContainer>
</template>
