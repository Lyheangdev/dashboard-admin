import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import type { IJoborder } from '~/shared/types/api.interface';

export const useUpdateJoborderForm = () => {
  const route = useRoute();

  const joborderSchema = toTypedSchema(
    z.object({
      workorder_id: z.string().min(1, { error: 'Please select workorder' }),
      code: z.string().min(1, { error: 'Please input code' }),
      status: z.string().min(1, { error: 'Please select status' }),
      note: z.string().optional(),
    }),
  );

  const { data: joborder, status: fetchingStatus } = useCustomFetch<IApiSingleResponse<IJoborder>>(
    `/admin/joborders/${Number(route.params?.id)}`,
    { key: `joborder-${route.params?.id}` },
  );

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: joborderSchema,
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

  watch(
    () => fetchingStatus.value,
    (s) => {
      if (s === 'success' && joborder) {
        resetForm({
          values: {
            workorder_id: `${joborder.value?.data?.workorder_id}` || '',
            code: `${joborder.value?.data?.code}`,
            status: `${joborder.value?.data.status}`,
            note: `${joborder.value?.data?.note}`,
          },
        });
      }
    },
    { immediate: true },
  );

  return {
    handleSubmit,
    errors,
    workorder_id,
    code,
    status,
    note,
    isDirtyForm: computed(() => formMeta.value.dirty),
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
