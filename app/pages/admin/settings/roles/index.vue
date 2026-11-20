<script setup lang="ts">
import { EPermission } from '~/shared/utils/authorities.enum';

definePageMeta({
  layout: 'admin',
  middleware: [
    function () {
      const auth = useAuthStore();
      if (!auth.user?.permissions?.includes(EPermission.ROLE_READ)) {
        return showError({
          statusCode: 403,
          statusMessage: 'Access Denied',
          message: 'Sorry, you do not have permission to access this page.',
        });
      }
    },
  ],
});
</script>

<template>
  <PageLayoutContainer page-label="Manage Permission">
    <!-- <RolePageTable /> -->
  </PageLayoutContainer>
</template>
