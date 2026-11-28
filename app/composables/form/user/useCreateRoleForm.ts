import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';

export const useCreateRoleForm = () => {
  const userAccessibilitySchema = toTypedSchema(
    z.object({
      role: z.string().min(1, { error: 'Please input role name' }),
      remark: z.string().optional(),
      menus: z.array(z.number()),
      permissions: z.array(z.number()),
    }),
  );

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

  return {
    handleSubmit,
    errors,
    role,
    remark,
    menus_ids,
    permission_ids,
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
