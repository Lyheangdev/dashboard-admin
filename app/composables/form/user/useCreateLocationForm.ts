import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';

export const useCreateLocationForm = () => {
  const locationSchema = toTypedSchema(
    z.object({
      location: z.string().min(1, { error: 'Please input location' }),
      remark: z.string().min(1, { error: 'Please input remark' }),
    }),
  );

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: locationSchema,
    initialValues: {
      location: '',
      remark: '',
    },
  });

  const { value: location, meta: locationMeta } = useField<string>('location');
  const { value: remark, meta: remarkMeta } = useField<string>('remark');

  return {
    handleSubmit,
    errors,
    location,
    remark,
    isValidForm: computed(() => formMeta.value.valid),
    isValidLocation: computed(() => locationMeta.valid),
    isValidRemark: computed(() => remarkMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
