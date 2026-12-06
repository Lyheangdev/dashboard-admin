import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import type { IProcess } from '~/shared/types/api.interface';

export const useUpdateProcessForm = () => {
  const route = useRoute();

  const userProcessSchema = toTypedSchema(
    z.object({
      process: z.string().min(1, { error: 'Please input process name' }),
      note: z.string().min(1, { error: 'Please input note' }),
    }),
  );

  const { data: processData, status: fetchingStatus } = useCustomFetch<
    IApiSingleResponse<IProcess>
  >(`/admin/processes/${Number(route.params?.id)}`, { key: `processes-${route.params?.id}` });

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: userProcessSchema,
    initialValues: {
      process: '',
      note: '',
    },
  });

  const { value: process, meta: processMeta } = useField<string>('process');
  const { value: note, meta: noteMeta } = useField<string>('note');

  watch(
    () => fetchingStatus.value,
    (s) => {
      if (s === 'success' && process) {
        resetForm({
          values: {
            process: `${processData.value?.data?.process}`,
            note: `${processData.value?.data?.note}`,
          },
        });
      }
    },
    { immediate: true },
  );

  return {
    handleSubmit,
    errors,
    process,
    note,
    isDirtyForm: computed(() => formMeta.value.dirty),
    isValidForm: computed(() => formMeta.value.valid),
    isValidProcess: computed(() => processMeta.valid),
    isValidNote: computed(() => noteMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
