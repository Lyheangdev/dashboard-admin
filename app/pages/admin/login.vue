<script setup lang="ts">
import IconUser from '~~/public/icons/user.svg';
import IconKey from '~~/public/icons/key.svg';
import IconOff from '~~/public/icons/eye-off.svg';
import IconOpen from '~~/public/icons/eye-open.svg';
import IconLoginLogo from '~~/public/icons/login-logo.svg';
import IconLoader from '~~/public/icons/loader.svg';
import IconCheck from '~~/public/icons/double-check.svg';
import IconLogo from '~~/public/icons/logo.svg';

import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';

import type { IAuthUser } from '~/shared/types/api.interface';

definePageMeta({
  layout: 'default',
});

useHead({
  title: 'Login',
});

const eyeCheck = ref(false);

const formState = reactive<{
  loading: boolean;
  error: boolean;
  msg: string;
  errorType: BannerType;
}>({ loading: false, error: false, msg: '', errorType: 'success' });

const { $url } = useApiUrlBuilder();
const { setUser } = useAuthStore();
const appConfig = useAppConfig();

const loginValidationSchema = toTypedSchema(
  z.object({
    code: z
      .string()
      .min(1, { error: 'Please input your employee code!' })
      .max(10, { error: 'Allow maximum 10 characters as emplpoyee code!' }),
    password: z
      .string()
      .nonempty({ error: 'Please input your password!' })
      .min(8, { error: 'Minimum password 8 characters length!' }),
  }),
);

const { handleSubmit, errors } = useForm({
  validationSchema: loginValidationSchema,
  initialValues: { code: '', password: '' },
});

const { value: code } = useField('code');
const { value: password } = useField('password');

const onSubmit = handleSubmit(async (formData) => {
  formState.loading = true;
  formState.error = false;
  formState.msg = '';

  writeAsyncWrapper({
    manualHandleErrorCatch: true,
    beginBlockHandler: () => {
      formState.loading = true;
      formState.error = false;
      formState.msg = '';
      return true;
    },
    tryBlockHandler: async () => {
      const response = await $fetch<IApiSingleResponse<IAuthUser>>($url('/auth/login'), {
        method: 'POST',
        body: { code: formData.code, password: formData.password },
        credentials: 'include',
      });
      if (!response?.status) throw new Error('Someting went wrong with client side, check env!');
      setUser({
        id: response?.data?.id,
        email: response?.data?.email,
        bio: response?.data?.bio,
        full_name: response?.data?.full_name,
        code: response?.data?.code,
        profile_url: response?.data?.profile_url,
        isBanned: response?.data?.isBanned,
        status: response?.data?.status,
        role: response?.data?.role,
        permissions: response?.data?.permissions,
        views: response?.data?.views,
        resources: response?.data?.resources,
        created_at: response?.data?.created_at,
      });
      await navigateTo(ROUTE.ADMIN);
    },
    catchBlockHandler: (err) => {
      formState.error = true;
      const { type, msg } = responseErrorExtrator(err);
      if (type === 'error') formState.errorType = 'error';
      else if (type === 'ban') formState.errorType = 'ban';
      formState.msg = msg;
    },
    finallyBlockHandler: () => {
      formState.loading = false;
    },
  });
});

//--- Toggle eye check
const hanldeTogglePassword = () => {
  eyeCheck.value = !eyeCheck.value;
};
</script>

<template>
  <form @submit.prevent="onSubmit" class="relative flex h-full flex-1 items-center justify-start">
    <div class="absolute top-0 right-0 bottom-0 left-0">
      <NuxtImg src="/images/bg_svi.png" class="size-full object-cover!" />
    </div>

    <div class="absolute right-8 bottom-8">
      <div>
        <div class="flex items-center gap-3">
          <IconLogo class="mb-2! h-15.25! w-17.25!" filled />
          <div class="flex flex-col">
            <div class="flex items-center text-xl font-medium text-white">Superior & Trusted</div>
            <p class="fx-focus text-xs! font-light text-gray-200">
              <b v-for="(char, i) in 'SVI (AEC) Company Limited'" :key="i" :style="{ '--i': i }">
                {{ char === ' ' ? '\u00A0' : char }}
              </b>
            </p>
          </div>
        </div>
      </div>
    </div>

    <div class="relative w-full max-w-xl px-22 py-8">
      <div class="flex flex-col items-center justify-center gap-1">
        <div class="mb-2 rounded-2xl px-4 py-2">
          <IconLoginLogo class="size-16! text-white" filled />
        </div>

        <div class="flex items-center gap-2 text-center text-[28px] font-bold">
          <h2 class="fx-chrome text-white">{{ appConfig.page.login.title }}</h2>
          <span class="font-bold! text-blue-400">{{ appConfig.page.login.titleVersion }}</span>
        </div>
        <p class="text-[15px] text-gray-400">
          {{ appConfig.page.login.subtitle }}
        </p>
      </div>

      <div class="mt-4 h-px w-full bg-gray-200/80" />

      <div class="mt-4 flex flex-col gap-8 py-2">
        <Alert :open="formState.error" :type="formState.errorType" :message="formState.msg" />

        <div class="flex flex-col gap-3.5">
          <!-- !Email field -->
          <div>
            <div
              class="relative flex items-center gap-2.5 rounded-lg bg-white py-1 pr-1.5 pl-2 outline outline-gray-200 drop-shadow-[0_1px_15px_rgba(0,0,0,0.06)] focus-within:outline-2 focus-within:outline-blue-400"
              :class="[
                {
                  'outline-2 outline-red-500 focus-within:outline-red-600': Boolean(errors?.code),
                },
              ]"
            >
              <div class="flex items-center gap-2">
                <IconUser class="size-6! text-blue-400" filled />
                <div class="h-4 w-px rounded-2xl bg-gray-200" />
              </div>
              <input
                v-model="code"
                name="code"
                type="text"
                placeholder="Enter employee code ..."
                autofocus
                autocorrect="true"
                autocomplete="true"
                autosave="true"
                class="w-full px-1.5 py-2 text-sm text-gray-600 uppercase outline-0 placeholder:text-sm placeholder:font-light placeholder:text-gray-400 placeholder:normal-case"
              />
              <IconCheck
                v-if="code && !errors?.code"
                class="absolute top-1/2 right-3 size-5! -translate-y-1/2 text-green-600"
                filled
              />
            </div>
            <BaseFieldErrorMessage :msg="errors?.code" />
          </div>

          <!-- !Password field -->
          <div>
            <div
              class="relative flex items-center gap-2.5 rounded-lg bg-white py-1 pr-1.5 pl-2 outline outline-gray-200 drop-shadow-[0_1px_15px_rgba(0,0,0,0.06)] focus-within:outline-2 focus-within:outline-blue-400"
              :class="[
                {
                  'outline-2 outline-red-500 focus-within:outline-red-600': Boolean(
                    errors?.password,
                  ),
                },
              ]"
            >
              <div class="flex items-center gap-2">
                <IconKey class="size-6! text-blue-400" filled />
                <div class="h-4 w-px rounded-2xl bg-gray-200" />
              </div>

              <input
                v-model="password"
                name="password"
                :type="eyeCheck ? 'text' : 'password'"
                placeholder="Enter password ..."
                class="w-full px-1.5 py-2 text-sm text-gray-600 outline-0 placeholder:text-sm placeholder:font-light placeholder:text-gray-400"
              />

              <button
                type="button"
                @click.stop="hanldeTogglePassword"
                class="absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer"
              >
                <IconOff v-if="!eyeCheck" class="mt-1 size-5! text-gray-400" filled />
                <IconOpen v-else class="mt-1 size-5! text-gray-400" filled />
              </button>
            </div>
            <BaseFieldErrorMessage :msg="errors?.password" />
          </div>
        </div>

        <!-- !Submit button -->
        <button
          :disabled="!code || !password || !!errors?.code || !!errors?.password"
          type="submit"
          class="flex w-full cursor-pointer items-center justify-center rounded-lg bg-linear-to-r from-blue-400 to-blue-600 py-2.5 font-medium text-gray-100 drop-shadow-[0_1px_15px_rgba(0,0,0,0.06)] transition-colors duration-300 ease-linear select-none hover:bg-blue-500"
          :class="[
            'disabled:cursor-not-allowed! disabled:from-transparent disabled:to-transparent disabled:text-gray-300 disabled:outline disabled:outline-blue-300 hover:disabled:outline-0',
          ]"
        >
          <div v-if="formState.loading" class="flex items-center gap-1.5">
            <IconLoader class="size-4! animate-spin" filled />
            <span>Waiting ...</span>
          </div>
          <span v-else class="contents">Authenticate</span>
        </button>

        <div class="mt-2 flex flex-col items-center justify-center gap-1.5">
          <span class="text-[13px] text-gray-200/80"
            >©<span class="font-medium text-gray-100">{{ new Date().getFullYear() }}</span>
            {{ appConfig.copyright }}</span
          >
          <span class="rounded-2xl bg-white/10 px-3 py-1 text-xs text-blue-400 backdrop-blur-xs"
            ><span class="font-semibold">Version</span> {{ appConfig.version }}</span
          >
        </div>
      </div>
    </div>
  </form>
</template>
