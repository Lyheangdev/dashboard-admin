import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';

export const useCreateJoborderForm = () => {
  const userJoborderschema = toTypedSchema(
    z.object({
      workorder_id: z.string().min(1, { error: 'Please select workorder' }),
      code: z.string().min(1, { error: 'Please input code' }),
      status: z.string().min(1, { error: 'Please select status' }),
      note: z.string().optional(),
    }),
  );

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: userJoborderschema,
    initialValues: {
      workorder_id: '',
      code: '',
      status: '',
      note: '',
    },
  });

  const { value: workorder_id, meta: workorderMeta } = useField<string>('workorder_id');
  const { value: code, meta: codeMeta } = useField<string>('code');
  const { value: status, meta: statusMeta } = useField<number>('status');
  const { value: note, meta: noteMeta } = useField<string>('note');

  return {
    handleSubmit,
    errors,
    workorder_id,
    code,
    status,
    note,
    isValidForm: computed(() => formMeta.value.valid),
    isValidWorkorder: computed(() => workorderMeta.valid),
    isValidStatus: computed(() => statusMeta.valid),
    isValidCode: computed(() => codeMeta.valid),
    isValidNote: computed(() => noteMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
