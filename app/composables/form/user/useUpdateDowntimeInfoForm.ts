import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import type { IDowntimeInfo } from '~/shared/types/api.interface';

export const useUpdateDowntimeInfoForm = () => {
  const route = useRoute();

  const downtimeInfoSchema = toTypedSchema(
    z.object({
      code: z.string().min(1, { error: 'Please input downtime code' }),
      symptom: z.string().min(1, { error: 'Please input downtime symptom' }),
      remark: z.string().min(1, { error: 'Please input remark' }),
    }),
  );

  const { data: downtime, status: fetchingStatus } = useCustomFetch<
    IApiSingleResponse<IDowntimeInfo>
  >(`/admin/downtime_infos/${Number(route.params?.id)}`, {
    key: `downtime-info-${route.params?.id}`,
  });

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: downtimeInfoSchema,
    initialValues: {
      code: '',
      symptom: '',
      remark: '',
    },
  });

  const { value: code, meta: codeMeta } = useField<string>('code');
  const { value: symptom, meta: symptomMeta } = useField<string>('symptom');
  const { value: remark, meta: remarkMeta } = useField<string>('remark');

  watch(
    () => fetchingStatus.value,
    (s) => {
      if (s === 'success' && downtime) {
        resetForm({
          values: {
            code: `${downtime.value?.data?.code}`,
            symptom: `${downtime.value?.data?.symptom}`,
            remark: `${downtime.value?.data?.remark}`,
          },
        });
      }
    },
    { immediate: true },
  );

  return {
    handleSubmit,
    errors,
    code,
    symptom,
    remark,
    isDirtyForm: computed(() => formMeta.value.dirty),
    isValidForm: computed(() => formMeta.value.valid),
    isValidCode: computed(() => codeMeta.valid),
    isValidSymptom: computed(() => symptomMeta.valid),
    isValidRemark: computed(() => remarkMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
