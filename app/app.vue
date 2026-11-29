<script setup lang="ts">
import { Toaster, toast } from '@yusufceng1z/ding-vue';
import IconCircleInfo from '~~/public/icons/form/circle-warning.svg';
import IconRight from '~~/public/icons/arrow-right.svg';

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
  old_role: string | null;
  new_role: string | null;
}
const auth = useAuthStore();
const isGobalModalOpen = ref(false);

const info = reactive({
  title: 'Action Required',
  subtitle: 'Important updates have been made to your account.',
  email: '',
  oldRole: '',
  newRole: '',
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
      if (streamResponse.type == 'UNLINK_USER') {
        const streamPayload = streamResponse.message as unknown as IUnLinnkUser;
        if (!(streamPayload.email == auth.user?.email)) return;
        isGobalModalOpen.value = true;
        info.title = 'Action Required';
        info.subtitle = 'Important updates have been made to your account.';
        info.email = streamPayload.email ?? 'Unknow';
        info.oldRole = streamPayload.old_role ?? 'Unknow';
        info.newRole = streamPayload.new_role ?? 'Unknow';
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
            <span class="text-blue-500">{{ info.email }}</span>, I would like to inform you that
            your account has been updated for the following condition.
          </p>
        </div>

        <div
          class="mx-5 mt-4 flex items-center gap-8 rounded-lg bg-gray-100/70 px-4 py-2.5 text-sm"
        >
          <div class="flex items-center gap-2.5">
            <span class="font-medium">Old Role:</span><span>{{ info.oldRole }}</span>
          </div>
          <IconRight class="size-4!" filled />
          <div class="flex items-center gap-2.5">
            <span class="font-medium">New Role:</span><span>{{ info.newRole }}</span>
          </div>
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
