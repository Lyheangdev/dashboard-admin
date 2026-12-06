<script setup lang="ts">
import { Toaster, toast } from '@yusufceng1z/ding-vue';
import IconCircleInfo from '~~/public/icons/form/circle-warning.svg';
import { SubscribeKey } from './shared/utils/subscribe-key.enum';

toast.configure({
  position: 'bottom-right',
  theme: 'dark',
  labels: { dismiss: 'Fermer la notification' },
  sound: true,
  held: 'list',
  volume: 1,
  springs: {
    enter: { stiffness: 220, damping: 24, mass: 2 },
  },
  icons: { success: [] },
});

//-- Realtime SSE
type SSEData<T> = {
  type: string;
  message: T;
};

interface IUnLinnkUser {
  code?: string | null;
  email: string;
  message: string | null;
}
const auth = useAuthStore();
const isGobalModalOpen = ref(false);

const info = reactive({
  title: 'Action Required',
  subtitle: 'Important updates have been made to your account.',
  email: '',
  message: '',
});

let eventSource: EventSource | null = null;

const initializeSseConnection = () => {
  eventSource = new EventSource('http://localhost:8000/api/v1/sse/stream');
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
      const streamResponse = JSON.parse(event.data) as unknown as SSEData<unknown>;
      if (
        [
          SubscribeKey.USER_DELETE_ROLE.toString(),
          SubscribeKey.USER_UPDATE_ROLE.toString(),
        ].includes(streamResponse.type)
      ) {
        const streamPayload = streamResponse.message as unknown as IUnLinnkUser;
        if (!(streamPayload.email == auth.user?.email)) return;
        isGobalModalOpen.value = true;
        info.title = 'Action Required';
        info.subtitle = 'Important updates have been made to your account.';
        info.email = streamPayload.email ?? 'Unknown';
        info.message = streamPayload.message ?? 'Unknown';
      }
    } catch {
      auth.updateSseStatus({
        isConnected: false,
        isError: true,
        title: 'SSE Connection Failed',
        subtitle: 'Realtime connection is broken.',
      });
    }
  };

  // EventSource automatically attempts reconnection.
  eventSource.onerror = (error) => {
    auth.updateSseStatus({
      isConnected: false,
      isError: true,
      title: 'SSE Connection Failed',
      subtitle: 'Realtime connection is not established.',
    });
    console.error(error);
  };
};

//-- Reinitialize connection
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
  (isSseConnected) => {
    if (!isSseConnected) {
      showToast({
        type: 'error',
        message: 'SSE connection error, being try to reconnect to server.',
      });
    }

    // if (isSseConnected) {
    //   showToast({ type: 'info', message: 'Sse connection successful.' });
    // }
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
    isGobalModalOpen.value = false;
  }
};
</script>

<template>
  <NuxtLayout>
    <NavigationPending />
    <Modal
      v-model="isGobalModalOpen"
      :title="info.title"
      :subtitle="info.subtitle"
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
            <span class="text-blue-500">{{ info.email }}</span>
          </p>
          <p class="text-sm text-gray-600 mt-2"><span class="font-medium">Important Notice: </span>{{ info.message }}</p>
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
