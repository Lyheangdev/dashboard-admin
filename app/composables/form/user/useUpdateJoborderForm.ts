import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import type { IJoborder } from '~/shared/types/api.interface';

export const useUpdateJoborderForm = () => {
  const route = useRoute();

  const joborderSchema = toTypedSchema(
    z.object({
      workorder_id: z.string().min(1, { error: 'Please select workorder' }),
      code: z.string().optional(),
      qty: z.number({ error: 'Please input quantity' }),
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
      note: '',
    },
  });

  const { value: workorder_id, meta: workorderMeta } = useField<string>('workorder_id');
  const { value: code, meta: codeMeta } = useField<string>('code');
  const { value: qty, meta: qtyMeta } = useField<number>('qty');
  const { value: note, meta: noteMeta } = useField<string>('note');

  watch(
    () => fetchingStatus.value,
    (s) => {
      if (s === 'success' && joborder) {
        resetForm({
          values: {
            workorder_id: `${joborder.value?.data?.workorder_id}` || '',
            code: `${joborder.value?.data?.code}`,
            qty: joborder.value?.data.qty || 0,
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
    qty,
    note,
    isDirtyForm: computed(() => formMeta.value.dirty),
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
