<script setup lang="ts">
import { useCreateRoleForm } from '~/composables/form/user/useCreateRoleForm';
import type { IMenu, IPermission } from '~/shared/types/api.interface';
import IconBinding from '~~/public/icons/connect.svg';

useHead({
  title: 'Create Role',
});

definePageMeta({
  layout: 'admin',
});

const isLoading = ref(false);

const { $url } = useApiUrlBuilder();
const router = useRouter();

const {
  handleSubmit,
  clearForm,
  role,
  remark,
  menus_ids,
  permission_ids,
  errors,
  isValidForm,
  isValidRole,
  isValidRemark,
  isValidMenus,
  isValidPermissions,
} = useCreateRoleForm();

const { data: menus } = await useCustomFetch<IApiCollectionResponse<IMenu>>('/admin/menus', {
  key: 'menus',
});

const { data: permissions } = await useCustomFetch<IApiCollectionResponse<IPermission>>(
  '/admin/permissions',
  { key: 'permissions' },
);

//--- Group actions by resources
const permissionsList = computed(() => {
  const groupPermissions = new Map<string, IPermission[]>();
  const dataPermissions = permissions.value?.data ?? [];
  if (!dataPermissions?.length) return [];
  for (const permission of dataPermissions) {
    const resource = permission.resource ?? '';
    const existing = groupPermissions.get(resource);
    if (existing) existing.push(permission);
    else groupPermissions.set(resource, [permission]);
  }
  return groupPermissions;
});

const onSubmit = handleSubmit(async (formdata) => {
  writeAsyncWrapper({
    tryBlockHandler: async () => {
      isLoading.value = true;
      const res = await $fetch<IApiSingleResponse<any>>($url('/admin/roles'), {
        method: 'POST',
        body: {
          role: formdata.role,
          remark: formdata.remark,
          menus_ids: toValue(menus_ids),
          permission_ids: toValue(permission_ids),
        },
        credentials: 'include',
      });
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({ type: 'success', message: res?.message || 'Create role successfully.' });
      router.back();
    },
    finallyBlockHandler: () => {
      isLoading.value = false;
    },
  });
});

const handleSelectMenu = (isEnable: boolean, id: number) => {
  if (isEnable) menus_ids.value = [...(menus_ids.value || []), id];
  else menus_ids.value = menus_ids.value.filter((v) => v != id);
};

const handleSelectPermission = (isEnable: boolean, id: number) => {
  if (isEnable) permission_ids.value = [...(permission_ids.value || []), id];
  else permission_ids.value = permission_ids.value.filter((v) => v != id);
};
</script>

<template>
  <PageLayoutContainer page-label="Create User" container-class="px-0! py-0! bg-transparent!">
    <form class="flex w-full! flex-col" @submit.prevent="onSubmit">
      <FormRequestHeader :isloading="isLoading" @clear="clearForm">
        <template #rigt-edge>
          <button
            :disabled="isLoading || !isValidForm"
            type="submit"
            class="flex w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-blue-400 px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          >
            <IconBinding class="size-3!" filled />
            <span>Create Now</span>
          </button>
        </template>
      </FormRequestHeader>

      <div class="relative rounded-b-2xl bg-white">
        <FormTitleIntro title="Create Role Form" subtitle="Add new role for flexibility control" />

        <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl">
          <div class="relative col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5 pl-5">
            <BaseFieldSet label="Role Name" class="col-span-2">
              <BaseInput
                v-model="role"
                :disabled="isLoading"
                name="role"
                placeholder="Please Insert first name ..."
              />
              <BaseFieldErrorMessage :msg="errors?.role" />
            </BaseFieldSet>

            <BaseFieldSet label="Remark" class="col-span-2" show-as-optional>
              <BaseTextArea
                v-model="remark"
                :disabled="isLoading"
                name="remark"
                placeholder="Please role remark ..."
                :rows="5"
                :maxlength="500"
              />
              <BaseFieldErrorMessage :msg="errors?.remark" />
            </BaseFieldSet>

            <div class="col-span-2 mt-4">
              <h4 class="text-lg font-medium text-gray-700">System Menus</h4>
              <div class="col-span-2 mt-2 h-px w-full bg-gray-100" />
              <div class="mt-4 grid grid-cols-4 gap-4">
                <template v-for="m in menus?.data || []" :key="m?.id">
                  <BaseFieldSet :label="`${m?.menu}`" :required="false">
                    <BaseRadioGroup
                      :disabled="isLoading"
                      class="min-w-full"
                      :model-value="(menus_ids || []).includes(m?.id)"
                      :data="[
                        { label: 'Disable', value: false },
                        { label: 'Enable', value: true },
                      ]"
                      @update:model-value="(v) => handleSelectMenu(v as boolean, m?.id)"
                    />
                  </BaseFieldSet>
                </template>
              </div>
            </div>

            <div class="col-span-2 mt-4">
              <h4 class="text-lg font-medium text-gray-700">System Permissions</h4>
              <div class="col-span-2 mt-2 h-px w-full bg-gray-100" />
              <div class="mt-4 grid grid-cols-14">
                <div
                  class="col-span-3 rounded-tl-md bg-blue-400 py-1.5 pr-2 pl-4 text-sm font-medium text-white"
                >
                  Resource
                </div>
                <div
                  class="col-span-11 rounded-tr-md bg-blue-50 py-1.5 pr-2 pl-4 text-sm font-medium text-gray-700"
                >
                  Permissions
                </div>
                <!-- real content -->
                <template v-for="[resource, permissions] in permissionsList" :key="resource">
                  <div
                    class="col-span-3 border-x border-b border-white bg-blue-50 py-2 pt-8 pr-2 pl-4 text-sm font-medium text-gray-700"
                  >
                    {{ resource }}
                  </div>
                  <div
                    class="col-span-11 border-r border-b border-gray-100 py-2 pr-1 pl-2 text-gray-700"
                  >
                    <div class="grid grid-cols-3 gap-3">
                      <template v-for="p in permissions" :key="p?.id">
                        <div class="flex h-fit items-center gap-1.5">
                          <BaseSwitch
                            :disabled="isLoading"
                            :model-value="(permission_ids || []).includes(p?.id)"
                            size="small"
                            class="mt-0.5"
                            @update:model-value="(v) => handleSelectPermission(v as boolean, p?.id)"
                          />
                          <span class="text-xs">{{ p?.action }}</span>
                        </div>
                      </template>
                    </div>
                  </div>
                </template>
              </div>
            </div>
          </div>

          <div class="col-span-3 border-l border-gray-100 pt-4 pb-5">
            <RealtimieValidation
              :fields="[
                { label: 'Role', isValid: isValidRole },
                { label: 'Remark', isValid: isValidRemark },
                { label: 'Menus', isValid: isValidMenus },
                { label: 'Permissions', isValid: isValidPermissions },
              ]"
            />
          </div>
        </div>
      </div>
    </form>
  </PageLayoutContainer>
</template>
