import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import type { IOutput } from '~/shared/types/api.interface';

export const useUpdateOutputForm = () => {
  const route = useRoute();

  const outputSchema = toTypedSchema(
    z.object({
      process_id: z.string().min(1, { error: 'Please select process' }),
      wo_id: z.string().min(1, { error: 'Please select workorder' }),
      jo_id: z.string().min(1, { error: 'Please select joborder' }),
      project_id: z.string().min(1, { error: 'Please select project' }),
      downtime_info_id: z.string().optional(),
      defection_info_id: z.string().optional(),
      location_id: z.string().min(1, { error: 'Please select location' }),
      line_process_id: z.string().min(1, { error: 'Please select line' }),
      shift: z.string().min(1, { error: 'Please select shift' }),
      cycle_time: z.coerce.number({ error: 'Please input valid number' }),
      operation_ratio: z.coerce.number({ error: 'Please input valid number' }),
      output_yield: z.coerce.number({ error: 'Please input valid number' }),
      output_actual: z.coerce.number({ error: 'Please input valid number' }),
      downtime_minutes: z.coerce.number({ error: 'Please input valid number' }),
      defect_qty: z.coerce.number({ error: 'Please input valid number' }),
      status: z.string().min(1, { error: 'Please select status' }),
      start_datetime: z.string().min(1, { error: 'Please choose start time' }),
      end_datetime: z.string().min(1, { error: 'Please choose end time' }),
      published_date: z.string().min(1, { error: 'Please choose publish date' }),
      remark: z.string().optional(),
    }),
  );

  const { data: output, status: fetchingStatus } = useCustomFetch<IApiSingleResponse<IOutput>>(
    `/admin/outputs/${Number(route.params?.id)}`,
    { key: `output-${route.params?.id}` },
  );

  const {
    handleSubmit,
    errors,
    resetForm,
    meta: formMeta,
  } = useForm({
    validationSchema: outputSchema,
    initialValues: {
      process_id: '',
      wo_id: '',
      jo_id: '',
      project_id: '',
      defection_info_id: '',
      downtime_info_id: '',
      location_id: '',
      line_process_id: '',
      shift: '',
      published_date: '',
      start_datetime: '',
      end_datetime: '',
      defect_qty: 0,
      output_actual: 0,
    },
  });

  watch(
    () => fetchingStatus.value,
    (s) => {
      if (s === 'success' && output) {
        const data = output.value?.data;
        resetForm({
          values: {
            location_id: data?.location_id ? `${data?.location_id}` : undefined,
            project_id: data?.project?.id ? `${data?.project?.id}` : undefined,
            process_id: data?.process?.id ? `${data?.process?.id}` : undefined,
            wo_id: data?.workorder?.id ? `${data?.workorder?.id}` : undefined,
            jo_id: data?.joborder?.id ? `${data?.joborder?.id}` : undefined,
            line_process_id: data?.line_process?.line_id
              ? `${data?.line_process?.line_id}`
              : undefined,
            output_actual: data?.output_actual || 0,
            output_yield: data?.output_yield || 0,
            shift: data?.shift ? `${data?.shift}` : undefined,
            status: data?.status ? `${data?.status}` : undefined,
            defect_qty: data?.defect_qty || 0,
            cycle_time: data?.cycle_time || 0,
            downtime_minutes: data?.downtime_minutes || 0,
            operation_ratio: data?.operation_ratio || 0,
            defection_info_id: data?.defection_info_id ? `${data?.defection_info_id}` : undefined,
            downtime_info_id: data?.downtime_info_id ? `${data?.downtime_info_id}` : undefined,
            published_date: data?.publish_date ? formatUtcDate(`${data?.publish_date}`) : undefined,
            start_datetime: data?.start_datetime
              ? formatUtc(`${data?.start_datetime}`, 'technical')
              : undefined,
            end_datetime: data?.end_datetime
              ? formatUtc(`${data?.end_datetime}`, 'technical')
              : undefined,
            remark: data?.remark ? `${data?.remark}` : undefined,
          },
        });
      }
    },
    { immediate: true },
  );

  const { value: locationId, meta: locationIdMeta } = useField<string>('location_id');
  const { value: processId, meta: processIdMeta } = useField<string>('process_id');
  const { value: projectId, meta: projectIdMeta } = useField<string>('project_id');
  const { value: woId, meta: woIdMeta } = useField<string>('wo_id');
  const { value: joId, meta: joIdMeta } = useField<string>('jo_id');
  const { value: lineProcessId, meta: lineProcessIdMeta } = useField<string>('line_process_id');
  const { value: output_yield, meta: outputYieldMeta } = useField<number>('output_yield');
  const { value: output_actual, meta: outputActualMeta } = useField<number>('output_actual');
  const { value: shift, meta: shiftMeta } = useField<string>('shift');
  const { value: cycle_time, meta: cycleTimeMeta } = useField<number>('cycle_time');
  const { value: operation_ratio, meta: operationRatioMeta } = useField<number>('operation_ratio');
  const { value: downtime_minutes, meta: downtimeMinutesMeta } =
    useField<number>('downtime_minutes');
  const { value: downtimeInfoId, meta: downtimeInfoIdMeta } = useField<string>('downtime_info_id');
  const { value: defectionInfoId, meta: defectionInfoIdMeta } =
    useField<string>('defection_info_id');
  const { value: defect_qty, meta: defectQtyMeta } = useField<number>('defect_qty');
  const { value: status, meta: statusMeta } = useField<string>('status');
  const { value: startDatetime, meta: startDatetimeMeta } = useField<string>('start_datetime');
  const { value: endDatetime, meta: endDatetimeMeta } = useField<string>('end_datetime');
  const { value: publishDate, meta: publishDateMeta } = useField<string>('published_date');
  const { value: remark, meta: remarkMeta } = useField<string>('remark');

  return {
    handleSubmit,
    errors,
    processId,
    woId,
    joId,
    projectId,
    downtimeInfoId,
    defectionInfoId,
    locationId,
    lineProcessId,
    shift,
    cycle_time,
    operation_ratio,
    output_yield,
    output_actual,
    downtime_minutes,
    defect_qty,
    status,
    startDatetime,
    endDatetime,
    publishDate,
    remark,
    isDirtyForm: computed(() => formMeta.value.dirty),
    isValidForm: computed(() => formMeta.value.valid),
    isValidProcess: computed(() => processIdMeta.valid),
    isValidWorkorder: computed(() => woIdMeta.valid),
    isValidJoborder: computed(() => joIdMeta.valid),
    isValidProject: computed(() => projectIdMeta.valid),
    isValidDowntimeInfo: computed(() => downtimeInfoIdMeta.valid),
    isValidDefectionInfo: computed(() => defectionInfoIdMeta.valid),
    isValidLocation: computed(() => locationIdMeta.valid),
    isValidLineProcess: computed(() => lineProcessIdMeta.valid),
    isValidShift: computed(() => shiftMeta.valid),
    isValidCycleTime: computed(() => cycleTimeMeta.valid),
    isValidOperationalRatio: computed(() => operationRatioMeta.valid),
    isValidOutputYield: computed(() => outputYieldMeta.valid),
    isValidOutputActual: computed(() => outputActualMeta.valid),
    isValidDowntimeMinute: computed(() => downtimeMinutesMeta.valid),
    isValidDefectQty: computed(() => defectQtyMeta.valid),
    isValidStatus: computed(() => statusMeta.valid),
    isValidStartdatetime: computed(() => startDatetimeMeta.valid),
    isValidEnddatetime: computed(() => endDatetimeMeta.valid),
    isValidPublishDate: computed(() => publishDateMeta.valid),
    isValidRemark: computed(() => remarkMeta.valid),
    clearForm: () => {
      resetForm();
    },
  };
};
