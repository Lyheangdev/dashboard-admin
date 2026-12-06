import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';

export const useCreateProcessForm = () => {
  const userProcessSchema = toTypedSchema(
    z.object({
      process: z.string().min(1, { error: 'Please input process name' }),
      note: z.string().min(1, { error: 'Please input note' }),
    }),
  );

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: userProcessSchema,
    initialValues: {
      process: '',
      note: '',
    },
  });

  const { value: process, meta: processMeta } = useField<string>('process');
  const { value: note, meta: noteMeta } = useField<string>('note');

  return {
    handleSubmit,
    errors,
    process,
    note,
    isValidForm: computed(() => formMeta.value.valid),
    isValidProcess: computed(() => processMeta.valid),
    isValidNote: computed(() => noteMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
