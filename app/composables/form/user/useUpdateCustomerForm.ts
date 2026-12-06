import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import type { ICustomer } from '~/shared/types/api.interface';

export const useUpdateCustomerForm = () => {
  const route = useRoute();

  const userCustomerSchema = toTypedSchema(
    z.object({
      name: z.string().min(1, { error: 'Please input customer name' }),
      description: z.string().min(1, { error: 'Please input description' }),
    }),
  );

  const { data: customer, status: fetchingStatus } = useCustomFetch<IApiSingleResponse<ICustomer>>(
    `/admin/customers/${Number(route.params?.id)}`,
    { key: `customer-${route.params?.id}` },
  );

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: userCustomerSchema,
    initialValues: {
      name: '',
      description: '',
    },
  });

  const { value: name, meta: nameMeta } = useField<string>('name');
  const { value: description, meta: descriptionMeta } = useField<string>('description');

  watch(
    () => fetchingStatus.value,
    (s) => {
      if (s === 'success' && customer) {
        resetForm({
          values: {
            name: `${customer.value?.data?.name}`,
            description: `${customer.value?.data?.description}`,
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
    description,
    isDirtyForm: computed(() => formMeta.value.dirty),
    isValidForm: computed(() => formMeta.value.valid),
    isValidName: computed(() => nameMeta.valid),
    isValidDescription: computed(() => descriptionMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
