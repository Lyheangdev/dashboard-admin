<script setup lang="ts">
import type { IAuthUser } from '~/shared/types/api.interface';
import IconEarthLogo from '~~/public/icons/globe-logo.svg';
import IconLogout from '~~/public/icons/logout.svg';
import IconLoader from '~~/public/icons/loader.svg';

defineProps<{ activeMenuKey: string; menu: MenuList }>();
defineEmits<{
  (e: 'click', href: string): void;
}>();

const runtimeConfig = useRuntimeConfig();

const { $url } = useApiUrlBuilder();
const { clearnAuth, clearSseStatus } = useAuthStore();

const isLoading = ref(false);
const openModal = ref(false);

const handleLogout = async () => {
  writeAsyncWrapper({
    tryBlockHandler: async () => {
      isLoading.value = true;
      const response = await $fetch<IApiSingleResponse<IAuthUser>>(`${$url('/auth/logout')}`, {
        credentials: 'include',
      });
      if (!response?.status) throw new Error('Backend Error!');
      clearSseStatus();
      clearnAuth();
      await navigateTo(ROUTE.$auth('/login'), { replace: true });
      console.info('run in logout ....');
      showToast({ type: 'info', message: 'You have been logged out.' });
    },
    finallyBlockHandler: () => {
      isLoading.value = false;
    },
  });
};
</script>

<template>
  <Modal
    v-model="openModal"
    title="System Logout"
    subtitle="Are you sure you want to logout?"
    hide-close-button
  >
    <div class="flex items-center gap-1.5 px-5 py-1.5">
      <button
        @click.stop="openModal = false"
        class="max-w-1/2 shrink-0 grow cursor-pointer rounded-lg bg-blue-400 py-2 text-sm text-white"
      >
        Dismiss
      </button>

      <button
        @click.stop="handleLogout"
        class="flex max-w-1/2 shrink-0 grow cursor-pointer items-center justify-center rounded-lg bg-red-600 py-2 text-sm text-white"
      >
        <div v-if="isLoading" class="flex items-center gap-1.5">
          <IconLoader class="size-4! animate-spin text-white" filled />
          <span class="animate-pulse text-white">Pending ...</span>
        </div>
        <span v-else>Confirm</span>
      </button>
    </div>
  </Modal>

  <div
    class="flex h-screen max-h-screen w-full max-w-14 flex-col items-center overflow-x-clip overflow-y-auto bg-linear-to-b from-blue-500 to-blue-400"
  >
    <IconEarthLogo class="size-18! fill-white" filled />
    <nav class="relative flex flex-col gap-3.5">
      <template v-for="m in menu" :key="m.key">
        <div
          v-if="m?.isAuthorized"
          role="button"
          class="ease cursor-pointer rounded-xl p-1.5 transition-all duration-200 hover:-translate-x-0.5 hover:bg-white/20"
          :class="[{ 'bg-white/20': m.href == activeMenuKey }]"
          @click.stop="$emit('click', m?.href || '')"
        >
          <component :is="m.icon" class="size-6! text-gray-100!" filled />
        </div>
      </template>
    </nav>

    <button
      @click.stop="openModal = true"
      class="group absolute bottom-4 cursor-pointer rounded-full bg-white/15 p-1.5 duration-300 ease-linear hover:bg-white"
    >
      <IconLogout class="ease size-5! text-white duration-300 group-hover:text-blue-400" filled />
    </button>
  </div>
</template>
