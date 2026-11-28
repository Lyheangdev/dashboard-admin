<script setup lang="ts">
import { useUpdateRoleForm } from '~/composables/form/user/useUpdateRoleForm';
import type { IMenu, IPermission } from '~/shared/types/api.interface';
import IconEdit from '~~/public/icons/animate-edit.svg';
import IconSave from '~~/public/icons/save.svg';
import IconLoader from '~~/public/icons/loader.svg';
import { EResource } from '~/shared/utils/authorities.enum';
import IconDoubleKey from '~~/public/icons/double-key.svg';
import IconMenu from '~~/public/icons/menu.svg';

useHead({
  title: 'Update Role',
});

definePageMeta({
  layout: 'admin',
});

const { $url } = useApiUrlBuilder();
const router = useRouter();
const route = useRoute();

const formState = reactive({
  isLoading: false,
  editable: false,
  openModal: false,
  allowDirtyNavigation: false,
});

const {
  handleSubmit,
  clearForm,
  role,
  remark,
  menus_ids,
  permission_ids,
  errors,
  isDirtyForm,
  isValidForm,
  isValidRole,
  isValidRemark,
  isValidMenus,
  isValidPermissions,
} = useUpdateRoleForm();

const RESOURCE_LEVELS = [
  EResource.USER.toString(),
  EResource.USER_ACCESS.toString(),
  EResource.VIEW.toString(),
  EResource.PERMISSION.toString(),
  EResource.ROLE.toString(),
  EResource.SYSTEM_ACCESS.toString(),
  EResource.SSE.toString(),
  EResource.LOG.toString(),
];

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
  if (!dataPermissions.length) return groupPermissions;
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
    beginBlockHandler: () => {
      formState.allowDirtyNavigation = true;
      if (!isDirtyForm.value) {
        formState.editable = false;
        return false; //-- stop execution from the current block
      }
      formState.isLoading = true;
      return true;
    },
    tryBlockHandler: async () => {
      const res = await $fetch<IApiSingleResponse<any>>($url(`/admin/roles/${route.params?.id}`), {
        method: 'PUT',
        body: {
          role: formdata.role,
          remark: formdata.remark,
          view_ids: toValue(menus_ids),
          permission_ids: toValue(permission_ids),
        },
        credentials: 'include',
      });
      if (!res?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({ type: 'success', message: res?.message || 'Update role successfully.' });
      router.back();
    },
    finallyBlockHandler: () => {
      formState.editable = false;
      formState.openModal = false;
      formState.isLoading = false;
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

const checkResourceActive = (resource: string) => {
  const resource_permss_ids = new Set(
    (permissionsList.value.get(resource) || []).map((p) => p?.id),
  );
  const all_permission_ids = new Set(permission_ids.value);
  const diff = resource_permss_ids.difference(all_permission_ids);
  return diff.size == 0 ? true : false;
};

const handleSelectResource = (isCheck: boolean, resource: string) => {
  const resourcePermissons = permissionsList.value.get(resource);
  const permissions = new Set((resourcePermissons || []).map((p) => p?.id));
  if (isCheck) {
    permission_ids.value = [...permission_ids.value, ...permissions];
  } else {
    permission_ids.value = permission_ids.value.filter((pid) => !permissions.has(pid));
  }
};

const saveChanged = async () => {
  await onSubmit();
};

const unsaveChanged = () => {
  formState.openModal = false;
  formState.allowDirtyNavigation = true;
  router.back();
};
</script>

<template>
  <PageLayoutContainer page-label="Update Role" container-class="px-0! py-0! bg-transparent!">
    <FormUnsaveChangeWrapper
      :is-loading="formState.isLoading"
      :isFormDirty="isDirtyForm"
      :allowDirtyNavigation="formState.allowDirtyNavigation"
      :openModal="formState.openModal"
      @save-changed="saveChanged"
      @unsave-changed="unsaveChanged"
      @show-modal="(open) => (formState.openModal = open)"
    >
      <form class="flex w-full! flex-col" @submit.prevent="onSubmit">
        <FormRequestHeader :isloading="formState.isLoading" @clear="clearForm" hide-clear-button>
          <template #rigt-edge>
            <div class="flex items-center gap-2.5">
              <button
                v-if="!formState.editable"
                @click.stop="formState.editable = true"
                :disabled="formState.isLoading"
                type="button"
                class="flex w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-blue-400 px-4 py-2 text-sm text-white"
              >
                <IconEdit class="size-4!" filled />
                <span>Edit User</span>
              </button>
              <button
                v-else
                :disabled="formState.isLoading"
                type="submit"
                class="flex w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-blue-400 px-4 py-2 text-sm text-white"
              >
                <IconLoader v-if="formState.isLoading" class="size-4! animate-spin" filled />
                <IconSave v-else class="size-4!" filled />
                <span>Save Change</span>
              </button>
            </div>
          </template>
        </FormRequestHeader>

        <div class="relative rounded-b-2xl bg-white">
          <FormTitleIntro
            title="Update Role Form"
            subtitle="Update some information of the  role"
          />

          <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl">
            <div class="relative col-span-11 grid grid-cols-2 gap-3 pt-8 pr-4 pb-5 pl-5">
              <BaseFieldSet label="Role Name" class="col-span-2">
                <BaseInput
                  v-model="role"
                  :disabled="formState.isLoading || !formState.editable"
                  name="role"
                  placeholder="Please Insert first name ..."
                />
                <BaseFieldErrorMessage :msg="errors?.role" />
              </BaseFieldSet>

              <BaseFieldSet label="Remark" class="col-span-2" show-as-optional>
                <BaseTextArea
                  v-model="remark"
                  :disabled="formState.isLoading || !formState.editable"
                  name="remark"
                  placeholder="Please role remark ..."
                  :rows="5"
                  :maxlength="500"
                />
                <BaseFieldErrorMessage :msg="errors?.remark" />
              </BaseFieldSet>

              <div class="col-span-2 mt-2 h-px w-full bg-gray-100" />

              <div class="col-span-2 mt-6">
                <div class="flex items-center gap-2">
                  <IconMenu class="size-10! text-blue-400" filled />
                  <div>
                    <h4 class="text-lg font-medium text-gray-700">System Menus</h4>
                    <p class="text-xs text-gray-500">Choose menus which allow for current role</p>
                  </div>
                </div>

                <div class="mt-2 h-px w-full bg-gray-100" />
                <div class="mt-4 grid grid-cols-4 gap-4">
                  <template v-for="m in menus?.data || []" :key="m?.id">
                    <BaseFieldSet :label="`${m?.menu}`" :required="false" show-as-optional>
                      <BaseFancyRadio
                        trusy-label="Enable"
                        falsy-label="Disable"
                        :disabled="formState.isLoading || !formState.editable"
                        :model-value="!!(menus_ids || []).includes(m?.id)"
                        @update:model-value="(v) => handleSelectMenu(v as boolean, m?.id)"
                      />
                    </BaseFieldSet>
                  </template>
                </div>
              </div>

              <div class="col-span-2 mt-2 h-px w-full bg-gray-100" />

              <div class="col-span-2 mt-6">
                <div class="flex items-center gap-2">
                  <IconDoubleKey class="size-10! text-blue-400" filled />
                  <div>
                    <h4 class="text-lg font-medium text-gray-700">System Permissions</h4>
                    <p class="text-xs text-gray-500">Grant permissions control for current role</p>
                  </div>
                </div>

                <div class="col-span-2 mt-2 h-px w-full bg-gray-100" />
                <div class="mt-4 grid grid-cols-14">
                  <div
                    class="col-span-3 rounded-tl-xl bg-blue-400 py-2.5 pr-2 pl-5 text-sm font-medium text-white"
                  >
                    Resources Control
                  </div>
                  <div
                    class="col-span-11 rounded-tr-xl bg-blue-50/70 py-2.5 pr-2 pl-5 text-sm font-medium text-gray-700"
                  >
                    Permissions Control
                  </div>
                  <!-- real content -->
                  <template v-for="[resource, permissions] in permissionsList" :key="resource">
                    <div
                      class="col-span-3 flex items-center justify-center border-x border-b border-white bg-blue-50/70"
                    >
                      <div class="flex items-start gap-2.5">
                        <CheckBox
                          :is-checked="checkResourceActive(resource)"
                          class="mt-0.5"
                          @change="(isCheck) => handleSelectResource(isCheck, resource)"
                        />
                        <div class="flex flex-col gap-1">
                          <span class="line-clamp-1 text-[11px] text-gray-500">{{
                            RESOURCE_LEVELS.includes(resource)
                              ? '[System Level Control]'
                              : '[Feature Level Control]'
                          }}</span>
                          <span class="line-clamp-1 text-[13px] font-medium text-gray-700">
                            {{ resource }}</span
                          >
                        </div>
                      </div>
                    </div>
                    <div
                      class="col-span-11 border-r border-b border-gray-200/60 p-3.5 text-gray-700"
                    >
                      <div class="grid grid-cols-4 gap-x-3 gap-y-4">
                        <template v-for="p in permissions" :key="p?.id">
                          <div class="flex h-fit flex-col gap-1.5">
                            <span class="text-[11px]">{{ p?.action }}</span>
                            <BaseSwitch
                              :disabled="formState.isLoading || !formState.editable"
                              :model-value="(permission_ids || []).includes(p?.id)"
                              size="small"
                              class="mt-0.5"
                              @update:model-value="
                                (v) => handleSelectPermission(v as boolean, p?.id)
                              "
                            />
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
    </FormUnsaveChangeWrapper>
  </PageLayoutContainer>
</template>
