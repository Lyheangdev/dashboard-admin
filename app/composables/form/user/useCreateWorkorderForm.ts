import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';

export const useCreateWorkorderForm = () => {
  const userWorkorderSchema = toTypedSchema(
    z.object({
      project_id: z.string().min(1, { error: 'Please select project' }),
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
    validationSchema: userWorkorderSchema,
    initialValues: {
      project_id: '',
      code: '',
      status: '',
      note: '',
    },
  });

  const { value: project_id, meta: projectMeta } = useField<string>('project_id');
  const { value: code, meta: codeMeta } = useField<string>('code');
  const { value: status, meta: statusMeta } = useField<number>('status');
  const { value: note, meta: noteMeta } = useField<string>('note');

  return {
    handleSubmit,
    errors,
    project_id,
    code,
    status,
    note,
    isValidForm: computed(() => formMeta.value.valid),
    isValidProject: computed(() => projectMeta.valid),
    isValidStatus: computed(() => statusMeta.valid),
    isValidCode: computed(() => codeMeta.valid),
    isValidNote: computed(() => noteMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
