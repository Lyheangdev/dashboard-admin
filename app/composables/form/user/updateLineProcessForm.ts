import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import type { ILineProcess } from '~/shared/types/api.interface';

export const useUpdateLineProcessForm = () => {
  const route = useRoute();

  const userLineSchema = toTypedSchema(
    z.object({
      line_id: z.string().min(1, { error: 'Please select line' }),
      process_id: z.string().min(1, { error: 'Please select process' }),
      status: z.string().min(1, { error: 'Please select status' }),
      remark: z.string().optional(),
    }),
  );

  const { data: lineProcess, status: fetchingStatus } = useCustomFetch<
    IApiSingleResponse<ILineProcess>
  >(`/admin/line-processes/${Number(route.params?.id)}`, {
    key: `line-process-${route.params?.id}`,
  });

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: userLineSchema,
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

  watch(
    () => fetchingStatus.value,
    (s) => {
      if (s === 'success' && lineProcess) {
        resetForm({
          values: {
            line_id: `${lineProcess.value?.data?.line?.id}`,
            process_id: `${lineProcess.value?.data?.process?.id}`,
            status: `${lineProcess.value?.data?.status}`,
            remark: lineProcess.value?.data?.remark || '',
          },
        });
      }
    },
    { immediate: true },
  );

  return {
    handleSubmit,
    errors,
    line_id,
    process_id,
    status,
    remark,
    isDirtyForm: computed(() => formMeta.value.dirty),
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
