import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';

export const useCreateDowntimeInfoForm = () => {
  const downtimeInfoSchema = toTypedSchema(
    z.object({
      code: z.string().min(1, { error: 'Please input downtime code' }),
      symptom: z.string().min(1, { error: 'Please input downtime symptom' }),
      remark: z.string().min(1, { error: 'Please input remark' }),
    }),
  );

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: downtimeInfoSchema,
    initialValues: {
      code: '',
      symptom: '',
      remark: '',
    },
  });

  const { value: code, meta: codeMeta } = useField<string>('code');
  const { value: symptom, meta: symptomMeta } = useField<string>('symptom');
  const { value: remark, meta: remarkMeta } = useField<string>('remark');

  return {
    handleSubmit,
    errors,
    code,
    symptom,
    remark,
    isValidForm: computed(() => formMeta.value.valid),
    isValidCode: computed(() => codeMeta.valid),
    isValidSymptom: computed(() => symptomMeta.valid),
    isValidRemark: computed(() => remarkMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
