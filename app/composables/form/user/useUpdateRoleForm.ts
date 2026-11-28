import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import type { IRoleMenusPermissions } from '~/shared/types/api.interface';

export const useUpdateRoleForm = () => {
  const route = useRoute();

  const userAccessibilitySchema = toTypedSchema(
    z.object({
      role: z.string().min(1, { error: 'Please input role name' }),
      remark: z.string().optional(),
      menus: z.array(z.number()),
      permissions: z.array(z.number()),
    }),
  );

  const { data: roleDetail, status: fetchingStatus } = useCustomFetch<
    IApiSingleResponse<IRoleMenusPermissions>
  >(`/admin/roles/${route.params?.id}`, { key: `role-detail-${route?.params?.id}` });

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: userAccessibilitySchema,
    initialValues: {
      role: '',
      remark: '',
      menus: [],
      permissions: [],
    },
  });

  const { value: role, meta: roleMeta } = useField<string>('role');
  const { value: remark, meta: remarkMeta } = useField<string>('remark');
  const { value: menus_ids, meta: menusMeta } = useField<number[]>('menus');
  const { value: permission_ids, meta: permissionsMeta } = useField<number[]>('permissions');

  watch(
    () => fetchingStatus.value,
    (s) => {
      if (s === 'success' && roleDetail) {
        resetForm({
          values: {
            role: `${roleDetail.value?.data?.role}`,
            remark: `${roleDetail.value?.data?.remark}`,
            menus: (roleDetail.value?.data.views || []).map((m) => m?.id),
            permissions: (roleDetail.value?.data.permissions || []).map((p) => p?.id),
          },
        });
      }
    },
    { immediate: true },
  );

  return {
    handleSubmit,
    errors,
    role,
    remark,
    menus_ids,
    permission_ids,
    isDirtyForm: computed(() => formMeta.value.dirty),
    isValidForm: computed(() => formMeta.value.valid),
    isValidRole: computed(() => roleMeta.valid),
    isValidRemark: computed(() => remarkMeta.valid),
    isValidMenus: computed(() => menusMeta.valid),
    isValidPermissions: computed(() => permissionsMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
