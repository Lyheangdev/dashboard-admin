<script setup lang="ts">
import IconProfile from '~~/public/icons/profile.svg';
import IconHistory from '~~/public/icons/history.svg';
import { checkExactOnePermissionExist } from '~/shared/utils/authorities-helper';
import { EPermission } from '~/shared/utils/authorities.enum';

defineProps<{
  pageLabel: string;
  containerClass?: string;
}>();

const auth = useAuthStore();
const historyPanel = inject(COLLAPSE_HISTORY_KEY);

const handleToggleHistory = () => {
  if (!historyPanel) return;
  historyPanel.handleToggleCollapseHistory();
};
</script>

<template>
  <div class="relative mx-6 mt-4 mb-2 flex flex-col gap-2.5">
    <div class="flex items-center justify-between">
      <div class="flex flex-col gap-0.5">
        <h4 class="text-2xl font-bold text-gray-600">{{ pageLabel }}</h4>
        <div class="flex items-center gap-1.5">
          <span class="text-[13px] font-bold text-gray-600">Path:</span>
          <Breadcrumb />
        </div>
      </div>
      <div class="relative flex items-center gap-3.5">
        <button
          class="flex cursor-pointer items-center gap-1.5 rounded-md"
          @click.stop="handleToggleHistory"
        >
          <IconHistory class="size-4! text-blue-400" filled />
          <span class="text-xs text-blue-400">History</span>
        </button>
        <div class="h-4 w-px bg-blue-300" />
        <!-- Sse status -->
        <div
          class="flex items-center gap-2.5 rounded-[10px] border border-gray-200/90 bg-white px-3 py-1.75"
        >
          <div
            class="relative flex size-2.5 items-center justify-center rounded-full bg-green-500"
            :class="[{ 'bg-red-500!': !auth?.sse?.isConnected }]"
          >
            <div
              class="absolute top-1/2 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-green-400"
              :class="[{ 'bg-red-500!': !auth?.sse?.isConnected }]"
            />
          </div>
          <div class="flex items-center gap-1.5 text-xs">
            <span class="font-bold">SSE</span>
            <span>{{ auth?.sse?.isConnected ? 'connected' : 'disconnected' }}</span>
          </div>
        </div>
        <div class="h-4 w-px bg-blue-300" />
        <NotificationBell />
        <div
          v-if="
            checkExactOnePermissionExist(auth.user?.permissions || [], EPermission.ACCOUNT_READ)
          "
          class="h-4 w-px bg-blue-300"
        />

        <!-- Profile -->
        <div
          v-if="
            checkExactOnePermissionExist(auth.user?.permissions || [], EPermission.ACCOUNT_READ)
          "
          class="flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 pt-1 pb-1"
        >
          <IconProfile class="size-4.5! text-blue-500" filled />
          <NuxtLink
            :to="ROUTE.$settings('/settings/my-profile')"
            class="cursor-pointer text-sm font-medium text-blue-400 capitalize"
          >
            My profile
          </NuxtLink>
        </div>
      </div>
    </div>
    <div
      class="relative mt-2 max-w-full gap-2 rounded-xl border border-gray-300/70 bg-white p-2"
      :class="containerClass"
    >
      <slot />
    </div>
  </div>
</template>
