import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';

export const useCreateJoborderForm = () => {
  const userJoborderschema = toTypedSchema(
    z.object({
      workorder_id: z.string().min(1, { error: 'Please select workorder' }),
      code: z.string().optional(),
      qty: z.number({ error: 'Please input quantity' }),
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
      note: '',
    },
  });

  const { value: workorder_id, meta: workorderMeta } = useField<string>('workorder_id');
  const { value: code, meta: codeMeta } = useField<string>('code');
  const { value: qty, meta: qtyMeta } = useField<number>('qty');
  const { value: note, meta: noteMeta } = useField<string>('note');

  return {
    handleSubmit,
    errors,
    workorder_id,
    code,
    qty,
    note,
    isValidForm: computed(() => formMeta.value.valid),
    isValidWorkorder: computed(() => workorderMeta.valid),
    isValidQty: computed(() => qtyMeta.valid),
    isValidCode: computed(() => codeMeta.valid),
    isValidNote: computed(() => noteMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
