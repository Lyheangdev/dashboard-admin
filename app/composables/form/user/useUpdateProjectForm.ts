import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import type { IProject } from '~/shared/types/api.interface';

export const useUpdateProjectForm = () => {
  const route = useRoute();

  const userProcessSchema = toTypedSchema(
    z.object({
      customer_id: z.string().min(1, { error: 'Please select customer' }),
      name: z.string().min(1, { error: 'Please input process name' }),
      unit_per_hour: z.number().gt(0, { error: 'Please input UPH' }),
      note: z.string().optional(),
    }),
  );

  const { data: project, status: fetchingStatus } = useCustomFetch<IApiSingleResponse<IProject>>(
    `/admin/projects/${Number(route.params?.id)}`,
    { key: `project-${route.params?.id}` },
  );

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: userProcessSchema,
    initialValues: {
      customer_id: '',
      name: '',
      note: '',
    },
  });

  const { value: customer_id, meta: customerMeta } = useField<string>('customer_id');
  const { value: name, meta: nameMeta } = useField<string>('name');
  const { value: unit_per_hour, meta: uphMeta } = useField<number>('unit_per_hour');
  const { value: note, meta: noteMeta } = useField<string>('note');

  watch(
    () => fetchingStatus.value,
    (s) => {
      if (s === 'success' && project) {
        resetForm({
          values: {
            customer_id: `${project.value?.data?.customer_id}` || '',
            name: `${project.value?.data?.name}`,
            unit_per_hour: project.value?.data?.unit_per_hour,
            note: `${project.value?.data?.note}`,
          },
        });
      }
    },
    { immediate: true },
  );

  return {
    handleSubmit,
    errors,
    customer_id,
    name,
    unit_per_hour,
    note,
    isDirtyForm: computed(() => formMeta.value.dirty),
    isValidForm: computed(() => formMeta.value.valid),
    isValidCustomer: computed(() => customerMeta.valid),
    isValidName: computed(() => nameMeta.valid),
    isValidUph: computed(() => uphMeta.valid),
    isValidNote: computed(() => noteMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
