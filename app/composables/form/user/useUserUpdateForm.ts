import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import { EUSER_ACCESSIBILITY, EUSER_STATUS } from '~/shared/utils/user.enum';
import type { IUser } from '~/shared/types/api.interface';

export const useUserUpdateForm = (user: Ref<IUser | undefined>, status: Ref<string>) => {
  const updateUserSchema = toTypedSchema(
    z.object({
      first_name: z
        .string()
        .nonempty({ error: 'Please input your first name!' })
        .max(10, { error: 'Your first name is too long!' }),
      last_name: z
        .string()
        .nonempty({ error: 'Please input your last name!' })
        .max(10, { error: 'Your last name is too long!' }),
      email: z
        .string()
        .min(1, { error: 'Please input your email address!' })
        .pipe(z.email({ error: 'Invalid email address!' })),
      bio: z
        .string()
        .nonempty({ error: 'Please write biography!' })
        .max(100, { error: 'Your biography is too long!' }),
      code: z
        .string()
        .nonempty({ error: 'Please input your code!' })
        .max(10, { error: 'Your code is too long!' }),
      isBanned: z.boolean().optional(),
      status: z.number().optional(),
    }),
  );

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: updateUserSchema,
    initialValues: {
      first_name: '',
      last_name: '',
      email: '',
      bio: '',
      code: '',
      isBanned: EUSER_ACCESSIBILITY.UNBANNED,
      status: EUSER_STATUS.INACTIVE,
    },
  });

  const { value: first_name, meta: fnameMeta } = useField<string>('first_name');
  const { value: last_name, meta: lnameMeta } = useField<string>('last_name');
  const { value: bio, meta: bioMeta } = useField<string>('bio');
  const { value: code, meta: codeMeta } = useField<string>('code');
  const { value: email, meta: emailMeta } = useField<string>('email');
  const { value: userStatus, meta: statusMeta } = useField<string | number>('status');
  const { value: isBanned, meta: bannedMeta } = useField<boolean>('isBanned');

  watch(
    [first_name, last_name],
    ([fname, lname]) => {
      email.value = `${fname}${lname}@svi-aec.com`.toLowerCase();
    },
    { immediate: false },
  );

  watch(
    [status],
    ([s]) => {
      if (s === 'success' && user) {
        resetForm({
          values: {
            first_name: user.value?.first_name || undefined,
            last_name: user.value?.last_name || undefined,
            email: user.value?.email || undefined,
            code: user.value?.code || undefined,
            bio: user.value?.bio || undefined,
            isBanned: user.value?.isBanned || EUSER_ACCESSIBILITY.UNBANNED,
            status: user.value?.status || EUSER_STATUS.INACTIVE,
          },
        });
      }
    },
    { immediate: true },
  );

  return {
    handleSubmit,
    errors,
    first_name,
    last_name,
    bio,
    code,
    email,
    isBanned,
    userStatus,
    isDirtyForm: computed(() => formMeta.value.dirty),
    isValidForm: computed(() => formMeta.value.valid),
    isValidFirstname: computed(() => fnameMeta.valid),
    isValidLastname: computed(() => lnameMeta.valid),
    isValidEmail: computed(() => emailMeta.valid),
    isValidCode: computed(() => codeMeta.valid),
    isValidBio: computed(() => bioMeta.valid),
    isValidStatus: computed(() => statusMeta.valid),
    isValidBanned: computed(() => bannedMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
