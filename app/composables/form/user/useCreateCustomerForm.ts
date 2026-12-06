import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';

export const useCreateCustomerForm = () => {
  const userCustomerSchema = toTypedSchema(
    z.object({
      name: z.string().min(1, { error: 'Please input customer name' }),
      description: z.string().min(1, { error: 'Please input description' }),
    }),
  );

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: userCustomerSchema,
    initialValues: {
      name: '',
      description: '',
    },
  });

  const { value: name, meta: nameMeta } = useField<string>('name');
  const { value: description, meta: descriptionMeta } = useField<string>('description');

  return {
    handleSubmit,
    errors,
    name,
    description,
    isValidForm: computed(() => formMeta.value.valid),
    isValidName: computed(() => nameMeta.valid),
    isValidDescription: computed(() => descriptionMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
