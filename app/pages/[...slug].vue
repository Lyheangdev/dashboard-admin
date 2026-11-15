<script setup lang="ts">
useHead({
  title: 'Not Found',
});

definePageMeta({
  layout: 'admin',
});
</script>

<template>
  <PageLayoutContainer page-label="Not Found" class="grow" container-class="flex flex-1 flex-col">
    <NotFoundPageFragment />
  </PageLayoutContainer>
</template>
