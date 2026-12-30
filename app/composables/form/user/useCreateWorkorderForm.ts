import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import { EWORKORDER_STATUS } from '~/shared/utils/prod-status.enum';

export const useCreateWorkorderForm = () => {
  const userWorkorderSchema = toTypedSchema(
    z.object({
      project_id: z.string().min(1, { error: 'Please select project' }),
      code: z.string().min(1, { error: 'Please input code' }),
      qty: z
        .number({ error: 'Please input valid number' })
        .positive({ error: 'Please input value greater than 0' }),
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
    validationSchema: userWorkorderSchema,
    initialValues: {
      project_id: '',
      code: '',
      status: EWORKORDER_STATUS.NEW,
      note: '',
    },
  });

  const { value: project_id, meta: projectMeta } = useField<string>('project_id');
  const { value: code, meta: codeMeta } = useField<string>('code');
  const { value: qty, meta: qtyMeta } = useField<number>('qty');
  const { value: status, meta: statusMeta } = useField<number>('status');
  const { value: note, meta: noteMeta } = useField<string>('note');

  return {
    handleSubmit,
    errors,
    project_id,
    code,
    status,
    qty,
    note,
    isValidForm: computed(() => formMeta.value.valid),
    isValidProject: computed(() => projectMeta.valid),
    isValidStatus: computed(() => statusMeta.valid),
    isValidCode: computed(() => codeMeta.valid),
    isValidQty: computed(() => qtyMeta.valid),
    isValidNote: computed(() => noteMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
