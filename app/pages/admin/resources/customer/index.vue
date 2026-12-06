<script setup lang="ts">
import { checkExactOnePermissionExist } from '~/shared/utils/authorities-helper';
import { EPermission } from '~/shared/utils/authorities.enum';

useHead({
  title: 'Manager Customers',
});

definePageMeta({
  layout: 'admin',
  middleware: [
    function () {
      const auth = useAuthStore();
      const isAllow = checkExactOnePermissionExist(
        auth.user?.permissions || [],
        EPermission.CUSTOMER_READ,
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
  <PageLayoutContainer page-label="Manage Customer" container-class="p-0!">
    <CustomerTable />
  </PageLayoutContainer>
</template>
