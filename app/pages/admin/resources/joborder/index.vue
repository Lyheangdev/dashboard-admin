<script setup lang="ts">
import { checkExactOnePermissionExist } from '~/shared/utils/authorities-helper';
import { EPermission } from '~/shared/utils/authorities.enum';

useHead({
  title: 'Manager Joborders',
});

definePageMeta({
  layout: 'admin',
  middleware: [
    function () {
      const auth = useAuthStore();
      const isAllow = checkExactOnePermissionExist(
        auth.user?.permissions || [],
        EPermission.JOBORDER_READ,
      );
      if (!isAllow) {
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
  <PageLayoutContainer page-label="Manage Joborders" container-class="p-0!">
    <JoborderTable />
  </PageLayoutContainer>
</template>
