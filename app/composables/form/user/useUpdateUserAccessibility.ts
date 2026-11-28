import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import type { IUser } from '~/shared/types/api.interface';

export const useUpdateUserAccessibility = () => {
  const route = useRoute();

  const userAccessibilitySchema = toTypedSchema(
    z.object({
      user_id: z.string().min(1, { error: 'Please choose user!' }),
      role_id: z.string().min(1, { error: 'Please choose role!' }),
    }),
  );

  const { data: userAccess, status: fetchingStatus } = useCustomFetch<IApiSingleResponse<IUser>>(
    `/admin/system-access/user/${route?.params?.id}`,
    { key: `users-accessibility-${route?.params?.id}` },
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

  watch(
    [fetchingStatus],
    ([s]) => {
      if (s === 'success' && userAccess) {
        resetForm({
          values: {
            user_id: `${userAccess.value?.data?.id}`,
            role_id: `${userAccess.value?.data?.role?.id}`,
          },
        });
      }
    },
    { immediate: true },
  );

  return {
    handleSubmit,
    errors,
    user_id,
    role_id,
    isDirtyForm: computed(() => formMeta.value.dirty),
    isValidForm: computed(() => formMeta.value.valid),
    isValidUserId: computed(() => userIdMeta.valid),
    isValidRoleId: computed(() => roleIdMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
