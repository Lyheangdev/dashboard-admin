import { useField, useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';

export const useCreateOutputForm = () => {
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
      cycle_time: z.number({ error: 'Please input valid number' }),
      operation_ratio: z.number({ error: 'Please input valid number' }),
      output_yield: z.number({ error: 'Please input valid number' }),
      output_actual: z.number({ error: 'Please input valid number' }),
      downtime_minutes: z.number({ error: 'Please input valid number' }),
      defect_qty: z.number({ error: 'Please input valid number' }),
      status: z.string().min(1, { error: 'Please select status' }),
      start_datetime: z.string().min(1, { error: 'Please choose start time' }),
      end_datetime: z.string().min(1, { error: 'Please choose end time' }),
      published_date: z.string().min(1, { error: 'Please choose publish date' }),
      remark: z.string().optional(),
    }),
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
    },
  });

  const { value: processId, meta: processIdMeta } = useField<string>('process_id');
  const { value: woId, meta: woIdMeta } = useField<string>('wo_id');
  const { value: joId, meta: joIdMeta } = useField<string>('jo_id');
  const { value: projectId, meta: projectIdMeta } = useField<string>('project_id');
  const { value: downtimeInfoId, meta: downtimeInfoIdMeta } = useField<string>('downtime_info_id');
  const { value: defectionInfoId, meta: defectionInfoIdMeta } =
    useField<string>('defection_info_id');
  const { value: locationId, meta: locationIdMeta } = useField<string>('location_id');
  const { value: lineProcessId, meta: lineProcessIdMeta } = useField<string>('line_process_id');
  const { value: shift, meta: shiftMeta } = useField<string>('shift');
  const { value: cycle_time, meta: cycleTimeMeta } = useField<number>('cycle_time');
  const { value: operation_ratio, meta: operationRatioMeta } = useField<number>('operation_ratio');
  const { value: output_yield, meta: outputYieldMeta } = useField<number>('output_yield');
  const { value: output_actual, meta: outputActualMeta } = useField<number>('output_actual');
  const { value: downtime_minutes, meta: downtimeMinutesMeta } =
    useField<number>('downtime_minutes');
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
