import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import type { IWorkorder } from '~/shared/types/api.interface';

export const useUpdateWorkorderForm = () => {
  const route = useRoute();

  const userWorkorderSchema = toTypedSchema(
    z.object({
      project_id: z.string().min(1, { error: 'Please select project' }),
      code: z.string().min(1, { error: 'Please input code' }),
      status: z.string().min(1, { error: 'Please select status' }),
      note: z.string().optional(),
    }),
  );

  const { data: workorder, status: fetchingStatus } = useCustomFetch<
    IApiSingleResponse<IWorkorder>
  >(`/admin/workorders/${Number(route.params?.id)}`, { key: `workorder-${route.params?.id}` });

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
  const { value: status, meta: statusMeta } = useField<string>('status');
  const { value: note, meta: noteMeta } = useField<string>('note');

  watch(
    () => fetchingStatus.value,
    (s) => {
      if (s === 'success' && workorder) {
        resetForm({
          values: {
            project_id: `${workorder.value?.data?.project_id}` || '',
            code: `${workorder.value?.data?.code}`,
            status: `${workorder.value?.data.status}`,
            note: `${workorder.value?.data?.note}`,
          },
        });
      }
    },
    { immediate: true },
  );

  return {
    handleSubmit,
    errors,
    project_id,
    code,
    status,
    note,
    isDirtyForm: computed(() => formMeta.value.dirty),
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
