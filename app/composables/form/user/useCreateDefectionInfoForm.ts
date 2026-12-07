import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';

export const useCreateDefectionInfoForm = () => {
  const defectionInfoSchema = toTypedSchema(
    z.object({
      mode: z.string().min(1, { error: 'Please input defection mode' }),
      note: z.string().min(1, { error: 'Please input note' }),
    }),
  );

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: defectionInfoSchema,
    initialValues: {
      mode: '',
      note: '',
    },
  });

  const { value: mode, meta: modeMeta } = useField<string>('mode');
  const { value: note, meta: noteMeta } = useField<string>('note');

  return {
    handleSubmit,
    errors,
    mode,
    note,
    isValidForm: computed(() => formMeta.value.valid),
    isValidMode: computed(() => modeMeta.valid),
    isValidNote: computed(() => noteMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
