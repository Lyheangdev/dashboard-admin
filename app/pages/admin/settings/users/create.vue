<script setup lang="ts">
import IconPlus from '~~/public/icons/plus.svg';

useHead({
  title: 'Create User',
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
  bio,
  first_name,
  last_name,
  code,
  email,
  errors,
  password,
  isValidForm,
  isValidFirstname,
  isValidLastname,
  isValidCode,
  isValidBio,
  isValidEmail,
  isValidPass,
} = useUserCreateForm();

const onSubmit = handleSubmit(async (formdata) => {
  writeAsyncWrapper({
    tryBlockHandler: async () => {
      const res = await $fetch<IApiSingleResponse<any>>($url('/admin/users'), {
        method: 'POST',
        body: {
          first_name: formdata.first_name,
          last_name: formdata.last_name,
          bio: formdata.bio,
          code: formdata.code.toUpperCase(),
          email: formdata.email.toLowerCase(),
          password: formdata.password,
        },
        credentials: 'include',
      });
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({ type: 'success', message: res?.message || 'Create user successfully.' });
      router.back();
    },
    finallyBlockHandler: () => {
      isLoading.value = false;
    },
  });
});
</script>

<template>
  <PageLayoutContainer page-label="Create User" container-class="px-0! py-0! bg-transparent!">
    <form class="flex w-full! flex-col" @submit.prevent="onSubmit">
      <FormRequestHeader :isloading="isLoading" @clear="clearForm">
        <template #rigt-edge>
          <button
            :disabled="isLoading || !isValidForm"
            type="submit"
            class="flex w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-blue-400 px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          >
            <IconPlus class="size-3!" filled />
            <span>Create User</span>
          </button>
        </template>
      </FormRequestHeader>

      <div class="relative rounded-b-2xl bg-white">
        <FormTitleIntro
          title="Create Internal User Form"
          subtitle="One account per user to access the system"
        />

        <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl pl-5">
          <div class="col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5">
            <BaseFieldSet label="First Name">
              <BaseInput
                :disabled="isLoading"
                v-model="first_name"
                name="first_name"
                placeholder="Please Insert first name ..."
              />
              <BaseFieldErrorMessage :msg="errors?.first_name" />
            </BaseFieldSet>

            <BaseFieldSet label="Last Name">
              <BaseInput
                :disabled="isLoading"
                name="last_name"
                v-model="last_name"
                placeholder="Please Insert last name ..."
              />
              <BaseFieldErrorMessage :msg="errors?.last_name" />
            </BaseFieldSet>

            <BaseFieldSet label="Email">
              <BaseInput
                :disabled="true"
                name="email"
                v-model="email"
                placeholder="Please Insert email ..."
              />
              <BaseFieldErrorMessage :msg="errors?.email" />
            </BaseFieldSet>

            <BaseFieldSet label="Employee Code">
              <BaseInput
                :disabled="isLoading"
                name="code"
                v-model="code"
                placeholder="Please Insert code ..."
                input-class="uppercase"
              />
              <BaseFieldErrorMessage :msg="errors?.code" />
            </BaseFieldSet>

            <BaseFieldSet label="Password" class="col-span-2">
              <BaseInput
                :disabled="isLoading"
                name="password"
                v-model="password"
                placeholder="Please Insert password ..."
              />
              <BaseFieldErrorMessage :msg="errors?.password" />
            </BaseFieldSet>

            <BaseFieldSet label="Biography" class="col-span-2">
              <BaseTextArea
                :disabled="isLoading"
                name="bio"
                v-model="bio"
                placeholder="PleaseWrite biography ..."
                :rows="5"
                :maxlength="500"
              />
              <BaseFieldErrorMessage :msg="errors?.bio" />
            </BaseFieldSet>
          </div>

          <div class="col-span-3 border-l border-gray-100 pt-4 pb-5">
            <RealtimieValidation
              :fields="[
                { label: 'First Name', isValid: isValidFirstname },
                { label: 'Last Name', isValid: isValidLastname },
                { label: 'Email', isValid: isValidEmail },
                { label: 'Code', isValid: isValidCode },
                { label: 'Bio', isValid: isValidBio },
                { label: 'Password', isValid: isValidPass },
              ]"
            />
          </div>
        </div>
      </div>
    </form>
  </PageLayoutContainer>
</template>
