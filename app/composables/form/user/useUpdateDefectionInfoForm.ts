import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import type { IDefectionInfo } from '~/shared/types/api.interface';

export const useUpdateDefectionInfoForm = () => {
  const route = useRoute();

  const defectionInfoSchema = toTypedSchema(
    z.object({
      mode: z.string().min(1, { error: 'Please input defection mode' }),
      note: z.string().min(1, { error: 'Please input note' }),
    }),
  );

  const { data: defection, status: fetchingStatus } = useCustomFetch<
    IApiSingleResponse<IDefectionInfo>
  >(`/admin/defection_infos/${Number(route.params?.id)}`, {
    key: `defection-info-${route.params?.id}`,
  });

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: defectionInfoSchema,
    initialValues: {
      mode: '',
      note: '',
    },
  });

  const { value: mode, meta: modeMeta } = useField<string>('mode');
  const { value: note, meta: noteMeta } = useField<string>('note');

  watch(
    () => fetchingStatus.value,
    (s) => {
      if (s === 'success' && defection) {
        resetForm({
          values: {
            mode: `${defection.value?.data?.mode}`,
            note: `${defection.value?.data?.note}`,
          },
        });
      }
    },
    { immediate: true },
  );

  return {
    handleSubmit,
    errors,
    mode,
    note,
    isDirtyForm: computed(() => formMeta.value.dirty),
    isValidForm: computed(() => formMeta.value.valid),
    isValidMode: computed(() => modeMeta.valid),
    isValidNote: computed(() => noteMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
