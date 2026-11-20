<script setup lang="ts">
useHead({
  title: 'Manager Users',
});

definePageMeta({
  layout: 'admin',
});
</script>

<template>
  <PageLayoutContainer page-label="Manage Users" container-class="p-0!">
    <UserTable />
  </PageLayoutContainer>
</template>
