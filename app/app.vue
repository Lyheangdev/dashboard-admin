<script setup lang="ts">
import { Toaster, toast } from '@yusufceng1z/ding-vue';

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
</script>

<template>
  <NavigationPending />
  <Toaster position="top-right" theme="system" nonce="nonce" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
