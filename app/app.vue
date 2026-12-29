<script setup lang="ts">
import { Toaster, toast } from '@yusufceng1z/ding-vue';
import IconCircleInfo from '~~/public/icons/form/circle-warning.svg';
import { useGlobalChannel } from './stores/useGlobalChannel';

toast.configure({
  position: 'bottom-right',
  theme: 'dark',
  labels: { dismiss: 'Fermer la notification' },
  sound: true,
  held: 'list',
  volume: 1,
  springs: { enter: { stiffness: 220, damping: 24, mass: 2 } },
  icons: { success: [] },
});

const auth = useAuthStore();
const globalChannel = useGlobalChannel();
const { sseEventHandler } = useSSEEventHandler();
const { $url } = useApiUrlBuilder();

let eventSource: EventSource | null = null;

/**
 * @description: SSE initialization
 */
const initializeSseConnection = () => {
  eventSource = new EventSource($url('/sse/stream'));
  eventSource.onopen = () => {
    auth.updateSseStatus({
      isConnected: true,
      isError: false,
      title: 'SSE Connection Success',
      subtitle: 'Realtime connection is ready.',
    });
  };
  eventSource.onmessage = (event: MessageEvent) => {
    try {
      const streamResponse = JSON.parse(event.data);
      sseEventHandler(streamResponse);
    } catch {
      auth.clearSseStatus();
      auth.clearnAuth();
      auth.updateSseStatus({
        isConnected: false,
        isError: true,
        title: 'SSE Connection Failed',
        subtitle: 'Realtime connection is broken.',
      });
    }
  };

  /**
   * @description: EventSource automatically attempts reconnection.
   * @param error
   */
  eventSource.onerror = (error) => {
    auth.clearSseStatus();
    auth.clearnAuth();
    auth.updateSseStatus({
      isConnected: false,
      isError: true,
      title: 'SSE Connection Failed',
      subtitle: 'Realtime connection is not established.',
    });
    console.error(error);
  };
};

/**
 * @description: Reinitialize connection
 */
watch(
  () => auth.isAuthenticated,
  (isAuthenticate) => {
    if (isAuthenticate) {
      initializeSseConnection();
    }
  },
  { immediate: false },
);

watch(
  () => auth.sse.isConnected,
  (isConnected, wasConnected) => {
    if (!isConnected) {
      showToast({
        type: 'error',
        message: 'SSE connection lost. Attempting to reconnect...',
      });
      return;
    }

    if (wasConnected === false) {
      showToast({
        type: 'success',
        message: 'SSE connection restored successfully.',
      });
    }
  },
);

onMounted(() => {
  initializeSseConnection();
});

onUnmounted(() => {
  eventSource?.close();
  auth.clearSseStatus();
  eventSource = null;
});

const handleReloadEntirePage = () => {
  if (typeof window !== 'undefined') {
    window.location.reload();
    globalChannel.close();
  }
};
</script>

<template>
  <NuxtLayout>
    <NavigationPending />
    <Modal
      v-model="globalChannel.isOpen"
      :title="globalChannel.title || ''"
      :subtitle="globalChannel.description || ''"
      hide-close-button
      prevent-auto-close
    >
      <template #icon-title>
        <div class="flex size-11 shrink-0 items-center justify-center rounded-full bg-blue-100/60">
          <IconCircleInfo class="size-9! text-blue-400" filled />
        </div>
      </template>

      <div class="flex flex-col">
        <div class="mt-2 flex flex-col gap-2 px-5">
          <p class="text-sm font-medium">Good morning!</p>
          <p class="text-sm text-gray-500">
            <span>It' good to see you, </span>
            <span class="text-blue-500">{{ globalChannel?.email }}</span>
          </p>
          <p class="mt-2 text-sm text-gray-600">
            <span class="font-medium">Important Notice: </span>{{ globalChannel?.title }}
          </p>
        </div>

        <div class="mt-2 flex flex-col gap-2.5 py-1.5">
          <div class="mt-2.5 h-px w-full bg-gray-200/60" />
          <button
            @click.stop="handleReloadEntirePage"
            class="mx-5 grow cursor-pointer rounded-lg bg-blue-400 py-2 text-sm text-white"
          >
            Confirm and see the change
          </button>
        </div>
      </div>
    </Modal>
    <Toaster position="top-right" theme="system" nonce="nonce" />
    <NuxtPage />
  </NuxtLayout>
</template>
