import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';

export const useCreateProjectForm = () => {
  const userProjectSchema = toTypedSchema(
    z.object({
      customer_id: z.string().min(1, { error: 'Please select customer' }),
      name: z.string().min(1, { error: 'Please input process name' }),
      unit_per_hour: z.number().gt(0, { error: 'Please input UPH' }),
      note: z.string().optional(),
    }),
  );

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: userProjectSchema,
    initialValues: {
      customer_id: '',
      name: '',
      note: '',
    },
  });

  const { value: customer_id, meta: customerMeta } = useField<string>('customer_id');
  const { value: name, meta: nameMeta } = useField<string>('name');
  const { value: unit_per_hour, meta: uphMeta } = useField<number>('unit_per_hour');
  const { value: note, meta: noteMeta } = useField<string>('note');

  return {
    handleSubmit,
    errors,
    customer_id,
    name,
    unit_per_hour,
    note,
    isValidForm: computed(() => formMeta.value.valid),
    isValidCustomer: computed(() => customerMeta.valid),
    isValidName: computed(() => nameMeta.valid),
    isValidUph: computed(() => uphMeta.valid),
    isValidNote: computed(() => noteMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
