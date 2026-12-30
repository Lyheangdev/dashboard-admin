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
      qty: z
        .number({ error: 'Please input valid number' })
        .positive({ error: 'Please input value greater than 0' }),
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
  const { value: qty, meta: qtyMeta } = useField<number>('qty');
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
            qty: workorder.value?.data?.qty || 0,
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
    qty,
    status,
    note,
    isDirtyForm: computed(() => formMeta.value.dirty),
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
