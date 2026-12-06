import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';

export const useCreateLineProcessForm = () => {
  const userProjectSchema = toTypedSchema(
    z.object({
      line_id: z.string().min(1, { error: 'Please select line' }),
      process_id: z.string().min(1, { error: 'Please select process' }),
      status: z.string().min(1, { error: 'Please select status' }),
      remark: z.string().optional(),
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
      line_id: '',
      process_id: '',
      status: '',
      remark: '',
    },
  });

  const { value: line_id, meta: lineMeta } = useField<string>('line_id');
  const { value: process_id, meta: processMeta } = useField<string>('process_id');
  const { value: status, meta: statusMeta } = useField<string>('status');
  const { value: remark, meta: remarkMeta } = useField<string>('remark');

  return {
    handleSubmit,
    errors,
    line_id,
    process_id,
    status,
    remark,
    isValidForm: computed(() => formMeta.value.valid),
    isValidLine: computed(() => lineMeta.valid),
    isValidProcess: computed(() => processMeta.valid),
    isValidStatus: computed(() => statusMeta.valid),
    isValidRemark: computed(() => remarkMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
