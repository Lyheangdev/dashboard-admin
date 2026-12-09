<script setup lang="ts">
useHead({
  title: 'Manage Hourly Output',
});

definePageMeta({
  layout: 'admin',
});
</script>

<template>
  <PageLayoutContainer page-label="Manage Hourly Output" container-class="p-0!">
    <OutputTable />
  </PageLayoutContainer>
</template>
