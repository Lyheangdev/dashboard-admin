import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import type { ILine } from '~/shared/types/api.interface';

export const useUpdateLineForm = () => {
  const route = useRoute();

  const userLineSchema = toTypedSchema(
    z.object({
      name: z.string().min(1, { error: 'Please input line name' }),
      note: z.string().min(1, { error: 'Please input note' }),
    }),
  );

  const { data: line, status: fetchingStatus } = useCustomFetch<IApiSingleResponse<ILine>>(
    `/admin/lines/${Number(route.params?.id)}`,
    { key: `line-${route.params?.id}` },
  );

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: userLineSchema,
    initialValues: {
      name: '',
      note: '',
    },
  });

  const { value: name, meta: nameMeta } = useField<string>('name');
  const { value: note, meta: noteMeta } = useField<string>('note');

  watch(
    () => fetchingStatus.value,
    (s) => {
      if (s === 'success' && line) {
        resetForm({
          values: {
            name: `${line.value?.data?.name}`,
            note: `${line.value?.data?.note}`,
          },
        });
      }
    },
    { immediate: true },
  );

  return {
    handleSubmit,
    errors,
    name,
    note,
    isDirtyForm: computed(() => formMeta.value.dirty),
    isValidForm: computed(() => formMeta.value.valid),
    isValidName: computed(() => nameMeta.valid),
    isValidNote: computed(() => noteMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
