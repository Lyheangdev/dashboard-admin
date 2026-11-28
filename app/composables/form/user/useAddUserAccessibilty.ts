import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';

export const useAddUserAccessibility = () => {
  const userAccessibilitySchema = toTypedSchema(
    z.object({
      user_id: z.string().min(1, { error: 'Please choose user!' }),
      role_id: z.string().min(1, { error: 'Please choose role!' }),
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
      user_id: '',
      role_id: '',
    },
  });

  const { value: user_id, meta: userIdMeta } = useField<string>('user_id');
  const { value: role_id, meta: roleIdMeta } = useField<string>('role_id');

  return {
    handleSubmit,
    errors,
    user_id,
    role_id,
    isValidForm: computed(() => formMeta.value.valid),
    isValidUserId: computed(() => userIdMeta.valid),
    isValidRoleId: computed(() => roleIdMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
