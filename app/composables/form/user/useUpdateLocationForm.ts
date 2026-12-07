import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import type { ILocation } from '~/shared/types/api.interface';

export const useUpdateLocationForm = () => {
  const route = useRoute();

  const locationSchema = toTypedSchema(
    z.object({
      location: z.string().min(1, { error: 'Please input location' }),
      remark: z.string().min(1, { error: 'Please input remark' }),
    }),
  );

  const { data: locations, status: fetchingStatus } = useCustomFetch<IApiSingleResponse<ILocation>>(
    `/admin/locations/${Number(route.params?.id)}`,
    { key: `location-${route.params?.id}` },
  );

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: locationSchema,
    initialValues: {
      location: '',
      remark: '',
    },
  });

  const { value: location, meta: locationMeta } = useField<string>('location');
  const { value: remark, meta: remarkMeta } = useField<string>('remark');

  watch(
    () => fetchingStatus.value,
    (s) => {
      if (s === 'success' && locations) {
        resetForm({
          values: {
            location: `${locations.value?.data?.location}`,
            remark: `${locations.value?.data?.remark}`,
          },
        });
      }
    },
    { immediate: true },
  );

  return {
    handleSubmit,
    errors,
    location,
    remark,
    isDirtyForm: computed(() => formMeta.value.dirty),
    isValidForm: computed(() => formMeta.value.valid),
    isValidLocation: computed(() => locationMeta.valid),
    isValidRemark: computed(() => remarkMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
