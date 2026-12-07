import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import type { ILineOwner } from '~/shared/types/api.interface';

export const useUpdateLineOwnerForm = () => {
  const route = useRoute();

  const lineOwnerSchema = toTypedSchema(
    z.object({
      line_process_id: z.string().min(1, { error: 'Please select line' }),
      owner_id: z.string().min(1, { error: 'Please select Owner' }),
      remark: z.string().min(1, { error: 'Please input remark' }),
    }),
  );

  const { data: lineOwners, status: fetchingStatus } = useCustomFetch<
    IApiSingleResponse<ILineOwner>
  >(`/admin/line-owners/${Number(route.params?.id)}`, { key: `line-owner-${route.params?.id}` });

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: lineOwnerSchema,
    initialValues: {
      line_process_id: '',
      owner_id: '',
      remark: '',
    },
  });

  const { value: lineProcessId, meta: lineProcessIdMeta } = useField<string>('line_process_id');
  const { value: ownerId, meta: ownerIdMeta } = useField<string>('owner_id');
  const { value: remark, meta: remarkMeta } = useField<string>('remark');

  watch(
    () => fetchingStatus.value,
    (s) => {
      if (s === 'success' && lineOwners) {
        resetForm({
          values: {
            line_process_id: `${lineOwners.value?.data?.line?.line_id}`,
            owner_id: `${lineOwners.value?.data?.owner?.id}`,
            remark: `${lineOwners.value?.data?.remark}`,
          },
        });
      }
    },
    { immediate: true },
  );

  return {
    handleSubmit,
    errors,
    lineProcessId,
    ownerId,
    remark,
    isDirtyForm: computed(() => formMeta.value.dirty),
    isValidForm: computed(() => formMeta.value.valid),
    isValidLine: computed(() => lineProcessIdMeta.valid),
    isValidOwner: computed(() => ownerIdMeta.valid),
    isValidRemark: computed(() => remarkMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
