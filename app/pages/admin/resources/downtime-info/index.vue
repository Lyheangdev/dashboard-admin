<script setup lang="ts">
import { checkExactOnePermissionExist } from '~/shared/utils/authorities-helper';
import { EPermission } from '~/shared/utils/authorities.enum';

useHead({
  title: 'Manager Downtime Info',
});

definePageMeta({
  layout: 'admin',
  middleware: [
    function () {
      const auth = useAuthStore();
      const isAllow = checkExactOnePermissionExist(
        auth.user?.permissions || [],
        EPermission.DOWNTIME_INFO_READ,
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
  <PageLayoutContainer page-label="Manage Downtime Info" container-class="p-0!">
    <DowntimeInfoTable />
  </PageLayoutContainer>
</template>
