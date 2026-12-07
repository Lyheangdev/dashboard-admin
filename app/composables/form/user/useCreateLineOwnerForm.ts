import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';

export const useCreateLineOwnerForm = () => {
  const lineOwnerSchema = toTypedSchema(
    z.object({
      line_process_id: z.string().min(1, { error: 'Please select line' }),
      owner_id: z.string().min(1, { error: 'Please select Owner' }),
      remark: z.string().min(1, { error: 'Please input remark' }),
    }),
  );

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: lineOwnerSchema,
    initialValues: {
      line_process_id: '',
      owner_id: '',
      remark: '',
    },
  });

  const { value: lineProcessId, meta: lineProcessIdMeta } = useField<string>('line_process_id');
  const { value: ownerId, meta: ownerIdMeta } = useField<string>('owner_id');
  const { value: remark, meta: remarkMeta } = useField<string>('remark');

  return {
    handleSubmit,
    errors,
    lineProcessId,
    ownerId,
    remark,
    isValidForm: computed(() => formMeta.value.valid),
    isValidLine: computed(() => lineProcessIdMeta.valid),
    isValidOwner: computed(() => ownerIdMeta.valid),
    isValidRemark: computed(() => remarkMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
