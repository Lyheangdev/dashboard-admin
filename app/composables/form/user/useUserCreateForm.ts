import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';

export const useUserCreateForm = () => {
  const creatUserSchema = toTypedSchema(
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
      password: z
        .string()
        .nonempty({ error: 'Please input your password!' })
        .min(8, { error: 'Minimum password 8 characters length!' }),
    }),
  );

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: creatUserSchema,
    initialValues: {
      first_name: '',
      last_name: '',
      email: '',
      bio: '',
      code: '',
      password: '12345678',
    },
  });

  const { value: first_name, meta: fnameMeta } = useField<string>('first_name');
  const { value: last_name, meta: lnameMeta } = useField<string>('last_name');
  const { value: bio, meta: bioMeta } = useField<string>('bio');
  const { value: code, meta: codeMeta } = useField<string>('code');
  const { value: email, meta: emailMeta } = useField<string>('email');
  const { value: password, meta: passwordMeda } = useField<string>('password');

  watch(
    [first_name, last_name],
    ([fname, lname]) => {
      email.value = `${fname}${lname}@svi-aec.com`.toLowerCase();
    },
    { immediate: false },
  );

  return {
    handleSubmit,
    errors,
    first_name,
    last_name,
    bio,
    code,
    email,
    password,
    isValidForm: computed(() => formMeta.value.valid),
    isValidFirstname: computed(() => fnameMeta.valid),
    isValidLastname: computed(() => lnameMeta.valid),
    isValidEmail: computed(() => emailMeta.valid),
    isValidCode: computed(() => codeMeta.valid),
    isValidBio: computed(() => bioMeta.valid),
    isValidPass: computed(() => passwordMeda.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
