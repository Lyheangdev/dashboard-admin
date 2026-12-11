<script setup lang="ts">
import IconEdit from '~~/public/icons/animate-edit.svg';
import IconSave from '~~/public/icons/save.svg';
import IconLoader from '~~/public/icons/loader.svg';

import type { IGeneralConfig } from '~/shared/types/api.interface';
import { useUpdateOutputForm } from '~/composables/form/user/useUpdateOutputForm';
import { prodStatusOptions } from '~/shared/utils/prod-status-helper';
import { shiftOptions } from '~/shared/utils/shift-helper';

useHead({
  title: 'Update Output',
});

definePageMeta({
  layout: 'admin',
});

const route = useRoute();
const router = useRouter();

const { $url } = useApiUrlBuilder();

const formState = reactive({
  isLoading: false,
  editable: false,
  openModal: false,
  allowDirtyNavigation: false,
});

const {
  handleSubmit,
  clearForm,
  locationId,
  projectId,
  processId,
  woId,
  joId,
  lineProcessId,
  shift,
  output_actual,
  output_yield,
  operation_ratio,
  cycle_time,
  defect_qty,
  downtime_minutes,
  defectionInfoId,
  downtimeInfoId,
  status,
  startDatetime,
  endDatetime,
  publishDate,
  remark,
  errors,
  isDirtyForm,
  isValidLocation,
  isValidProject,
  isValidProcess,
  isValidWorkorder,
  isValidJoborder,
  isValidLineProcess,
  isValidShift,
  isValidOutputActual,
  isValidOutputYield,
  isValidOperationalRatio,
  isValidCycleTime,
  isValidDefectQty,
  isValidDowntimeMinute,
  isValidDefectionInfo,
  isValidDowntimeInfo,
  isValidStatus,
  isValidStartdatetime,
  isValidEnddatetime,
  isValidPublishDate,
  isValidRemark,
} = useUpdateOutputForm();

//--- selected line process
const line_processes = computed(() => {
  return (config.value?.data?.line_processes || [])
    .filter((lp) => lp?.process_id == parseInt(processId.value))
    .map((x) => ({
      label: `${x?.process_name} ${x?.line_name}`,
      value: `${x?.line_id}`,
    }));
});

/**
 * @description: Get all configuration from backend
 */
const { data: config } = await useCustomFetch<IApiSingleResponse<IGeneralConfig>>(
  '/admin/config/output',
  { key: 'config' },
);

const allConfigs = computed(() => {
  const response = toValue(config)?.data;

  const projects = (response?.projects || [])?.map((x) => ({
    label: x?.name || '',
    value: `${x?.id}`,
  }));

  const processes = (response?.processes || [])?.map((x) => ({
    label: x?.process || '',
    value: `${x?.id}`,
  }));

  const workorders = (response?.workorders || [])?.map((x) => ({
    label: x?.code || '',
    value: `${x?.id}`,
  }));

  const joborders = (response?.joborders || [])?.map((x) => ({
    label: x?.code,
    value: `${x?.id}`,
  }));

  const locations = (response?.locations || [])?.map((x) => ({
    label: x?.location || '',
    value: `${x?.id}`,
  }));

  const lineProcesses = (response?.line_processes || [])?.map((x) => ({
    label: `${x?.process_name} ${x?.line_name}`,
    value: `${x?.line_id}`,
  }));

  const defectionInfos = (response?.defection_infos || [])?.map((x) => ({
    label: x?.mode || '',
    value: `${x?.id}`,
  }));

  const downtimeInfos = (response?.downtime_infos || [])?.map((x) => ({
    label: x?.code || '',
    value: `${x?.id}`,
  }));

  return {
    projects,
    processes,
    workorders,
    joborders,
    locations,
    lineProcesses,
    defectionInfos,
    downtimeInfos,
  };
});

/**
 * @description: Generate start time and end time selection option
 */
const prodTimeSlots = computed(() => {
  const times = generateTimeSlots();
  return times.map((x) => ({ label: x.label, value: x.time }));
});

/**
 * @description: Auto select for project, joborder
 */
const autoSelectOptions = computed(() => {
  const rawConfig = config.value?.data;

  const autoSelectJoborder = (rawConfig?.joborders || []).find(
    (jo) => jo.workorder_id == parseInt(woId.value),
  );

  const autoSelectWorkorder = (rawConfig?.workorders || []).find(
    (wo) => wo?.id == parseInt(woId.value),
  );

  const autoSelectProject = (rawConfig?.projects || []).find(
    (pj) => pj?.id == autoSelectWorkorder?.project_id,
  );

  /**
   * @Remark Set project id & joborder id into form
   */
  projectId.value = `${autoSelectProject?.id}`;
  joId.value = `${autoSelectJoborder?.id}`;

  return { autoSelectProject, autoSelectJoborder };
});

/**
 * @description: Calculate output yield
 */
const calculateYield = computed(() => {
  const prodActualOutput = output_actual.value || 0;
  const prodDefectedQTY = defect_qty.value || 0;

  let YIELD = 0;

  if (prodActualOutput > 0) {
    YIELD = (prodActualOutput - prodDefectedQTY) / prodActualOutput;
  }

  YIELD = parseFloat(YIELD.toFixed(4));
  output_yield.value = YIELD * 100;
  return YIELD * 100;
});

/**
 * @description: Calculate downtime minutes
 */
const calculateDowntimeMinutes = computed(() => {
  const project = autoSelectOptions?.value?.autoSelectProject;
  const prodActualOutput = output_actual.value || 0;
  const targetUPH = project?.unit_per_hour || 0;
  const prodUPHMinutes = 60;

  //-- Calculate to seek for how long taken for prodActualOutput
  let prodRunningMinutes = 0;

  if (targetUPH > 0) {
    prodRunningMinutes = (prodActualOutput * prodUPHMinutes) / targetUPH;
  }

  //-- 60 - prodRunningMinutes to find the actual downtime
  const downtime = parseFloat((60 - prodRunningMinutes).toFixed(4));
  downtime_minutes.value = downtime;

  return downtime > 0 ? downtime : 0;
});

/**
 * @description: Calculate operational ratio
 */
const calculateOR = computed(() => {
  const project = autoSelectOptions?.value?.autoSelectProject;
  const targetUPH = project?.unit_per_hour || 0;
  const prodActualOutput = output_actual.value || 0;

  let OR = 0;

  if (targetUPH > 0) {
    OR = prodActualOutput / targetUPH;
  }

  OR = parseFloat(OR.toFixed(4));
  operation_ratio.value = OR * 100;
  return OR * 100;
});

/**
 * @description: Calculate cycle time
 */
const calculateCT = computed(() => {
  const project = autoSelectOptions?.value?.autoSelectProject;
  const targetUPH = project?.unit_per_hour || 0;
  const prodUPHSeconds = 3600;

  let CT = 0;

  if (targetUPH > 0) {
    CT = prodUPHSeconds / targetUPH;
  }

  CT = parseFloat(CT.toFixed(4));
  cycle_time.value = CT;
  return CT;
});

const onSubmit = handleSubmit(async (formdata) => {
  console.log(formdata);
  writeAsyncWrapper({
    beginBlockHandler: () => {
      formState.allowDirtyNavigation = true;
      if (!isDirtyForm.value) {
        formState.editable = false;
        return false; //-- stop execution from the current block
      }
      formState.isLoading = true;
      return true;
    },
    tryBlockHandler: async () => {
      const response = await $fetch<IApiSingleResponse<any>>(
        $url(`/admin/outputs/${Number(route?.params?.id)}`),
        {
          method: 'PUT',
          body: {
            location_id: parseInt(formdata.location_id),
            project_id: parseInt(formdata.project_id),
            process_id: parseInt(formdata.process_id),
            wo_id: parseInt(formdata.wo_id),
            jo_id: parseInt(formdata.jo_id),
            line_process_id: parseInt(formdata.line_process_id),
            shift: parseInt(formdata.shift),
            output_yield: formdata.output_yield,
            output_actual: formdata.output_actual,
            operation_ratio: formdata.operation_ratio,
            cycle_time: formdata.cycle_time,
            defect_qty: formdata.defect_qty,
            downtime_minutes: formdata.downtime_minutes,
            downtime_info_id: formdata.downtime_info_id
              ? parseInt(formdata.downtime_info_id)
              : undefined,
            defection_info_id: formdata.defection_info_id
              ? parseInt(formdata.defection_info_id)
              : undefined,
            status: parseInt(formdata.status),
            start_datetime: formdata.start_datetime,
            end_datetime: formdata.end_datetime,
            publish_date: formdata.published_date,
            remark: formdata.remark,
          },
          credentials: 'include',
        },
      );
      if (!response?.status) throw new Error('Someting went wrong with client side, check env!');
      showToast({
        type: 'success',
        message: response?.message || 'Update user successfully.',
      });
      router.back();
    },
    finallyBlockHandler: () => {
      formState.editable = false;
      formState.openModal = false;
      formState.isLoading = false;
    },
  });
});

const saveChanged = async () => {
  await onSubmit();
};

const unsaveChanged = () => {
  formState.openModal = false;
  formState.allowDirtyNavigation = true;
  router.back();
};
</script>

<template>
  <PageLayoutContainer page-label="Update Output" container-class="px-0! py-0! bg-transparent!">
    <FormUnsaveChangeWrapper
      :is-loading="formState.isLoading"
      :isFormDirty="isDirtyForm"
      :allowDirtyNavigation="formState.allowDirtyNavigation"
      :openModal="formState.openModal"
      @save-changed="saveChanged"
      @unsave-changed="unsaveChanged"
      @show-modal="(open) => (formState.openModal = open)"
    >
      <form class="flex w-full! flex-col" @submit.prevent="onSubmit">
        <FormRequestHeader :isloading="formState.isLoading" @clear="clearForm" hide-clear-button>
          <template #rigt-edge>
            <div class="flex items-center gap-2.5">
              <button
                v-if="!formState.editable"
                @click.stop="formState.editable = true"
                :disabled="formState.isLoading"
                type="button"
                class="flex w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-blue-400 px-4 py-2 text-sm text-white"
              >
                <IconEdit class="size-4!" filled />
                <span>Edit Output</span>
              </button>
              <button
                v-else
                :disabled="formState.isLoading"
                type="submit"
                class="flex w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-blue-400 px-4 py-2 text-sm text-white"
              >
                <IconLoader v-if="formState.isLoading" class="size-4! animate-spin" filled />
                <IconSave v-else class="size-4!" filled />
                <span>Save Change</span>
              </button>
            </div>
          </template>
        </FormRequestHeader>

        <div class="relative rounded-b-2xl bg-white">
          <FormTitleIntro
            tag="Output Module"
            title="Output Form"
            subtitle="Update some information of the hourly output"
          />

          <div class="grid grid-cols-14 rounded-t-md rounded-b-2xl pl-5">
            <div class="col-span-11 grid grid-cols-3 gap-x-5 gap-y-6 pt-8 pr-4 pb-5">
              <BaseFieldSet label="Process" class="col-span-1" required>
                <BaseSelect
                  :disabled="formState.isLoading || !formState.editable"
                  v-model="processId"
                  name="processId"
                  placeholder="Choose Process"
                  :values="allConfigs.processes"
                />
                <BaseFieldErrorMessage :msg="errors?.process_id" />
              </BaseFieldSet>

              <BaseFieldSet label="Line" class="col-span-1" required>
                <BaseSelect
                  :disabled="formState.isLoading || !formState.editable"
                  v-model="lineProcessId"
                  name="lineProcessId"
                  placeholder="Choose Line"
                  :values="line_processes"
                />
                <BaseFieldErrorMessage :msg="errors?.line_process_id" />
              </BaseFieldSet>

              <BaseFieldSet label="Shift" class="col-span-1" required>
                <BaseSelect
                  :disabled="formState.isLoading || !formState.editable"
                  v-model="shift"
                  name="shift"
                  placeholder="Choose Shift"
                  :values="shiftOptions"
                />
                <BaseFieldErrorMessage :msg="errors?.shift" />
              </BaseFieldSet>

              <BaseFieldSet label="Prod. Start Time" class="col-span-1" required>
                <BaseSelect
                  :disabled="formState.isLoading || !formState.editable"
                  v-model="startDatetime"
                  name="startDatetime"
                  placeholder="Choose Start Time"
                  :values="prodTimeSlots"
                />
                <BaseFieldErrorMessage :msg="errors?.start_datetime" />
              </BaseFieldSet>

              <BaseFieldSet label="Prod. End Time" class="col-span-1" required>
                <BaseSelect
                  :disabled="formState.isLoading || !formState.editable"
                  v-model="endDatetime"
                  name="endDatetime"
                  placeholder="Choose End Time"
                  :values="prodTimeSlots"
                />
                <BaseFieldErrorMessage :msg="errors?.end_datetime" />
              </BaseFieldSet>

              <BaseFieldSet label="Prod. Submit Date" class="col-span-1" required>
                <DatePicker v-model="publishDate">
                  <template #default="{ displayDate, onOpen }">
                    <button
                      type="button"
                      class="z-0! flex w-full cursor-pointer items-center justify-between rounded-lg bg-gray-100 px-3.5 py-2 text-sm"
                      @click.stop="onOpen"
                    >
                      <span class="text-gray-500"> {{ displayDate }}</span>
                    </button>
                  </template>
                </DatePicker>
                <BaseFieldErrorMessage :msg="errors?.published_date" />
              </BaseFieldSet>

              <BaseFieldSet label="Workorder" class="col-span-1" required>
                <BaseSelect
                  v-model="woId"
                  name="woId"
                  :disabled="formState.isLoading || !formState.editable"
                  placeholder="Choose Workorder"
                  :values="allConfigs.workorders"
                />
                <BaseFieldErrorMessage :msg="errors?.wo_id" />
              </BaseFieldSet>

              <BaseFieldSet label="Project" show-as-optional>
                <BaseInput
                  :disabled="true"
                  :model-value="autoSelectOptions?.autoSelectProject?.name || 'N/A'"
                  name="project"
                  placeholder="Project"
                />
                <BaseFieldErrorMessage :msg="errors?.project_id" />
              </BaseFieldSet>

              <BaseFieldSet label="Joborder" show-as-optional>
                <BaseInput
                  type="number"
                  :disabled="true"
                  :model-value="autoSelectOptions?.autoSelectJoborder?.qty || 0"
                  name="joborder"
                  placeholder="Joborder Qty"
                />
                <BaseFieldErrorMessage :msg="errors?.jo_id" />
              </BaseFieldSet>

              <BaseFieldSet label="Prod. Output Actual">
                <BaseInput
                  type="number"
                  v-model="output_actual"
                  :disabled="formState.isLoading || !formState.editable"
                  :min="0"
                  name="output_actual"
                  placeholder="Input prod. actual output here ..."
                />
                <BaseFieldErrorMessage :msg="errors?.output_actual" />
              </BaseFieldSet>

              <BaseFieldSet label="Output Yield %" show-as-optional>
                <BaseInput
                  :disabled="true"
                  :model-value="`${calculateYield}%`"
                  name="yield"
                  placeholder="Yield Output"
                />
                <BaseFieldErrorMessage :msg="errors?.output_yield" />
              </BaseFieldSet>

              <BaseFieldSet label="Plan UPH" show-as-optional>
                <BaseInput
                  :disabled="true"
                  :model-value="autoSelectOptions?.autoSelectProject?.unit_per_hour || 0"
                  name="uph"
                  placeholder="Plan UPH"
                />
              </BaseFieldSet>

              <BaseFieldSet label="Downtime Minutes (mins)" show-as-optional>
                <BaseInput
                  type="number"
                  :model-value="calculateDowntimeMinutes"
                  :disabled="true"
                  name="downtime"
                  placeholder="Downtime minutes"
                />
                <BaseFieldErrorMessage :msg="errors?.downtime_minutes" />
              </BaseFieldSet>

              <BaseFieldSet label="CT (seconds/unit)" show-as-optional>
                <BaseInput
                  type="number"
                  :disabled="true"
                  :model-value="calculateCT"
                  name="cycle_time"
                  placeholder="Cycle Time ..."
                />
                <BaseFieldErrorMessage :msg="errors?.cycle_time" />
              </BaseFieldSet>

              <BaseFieldSet label="OR (%)" show-as-optional>
                <BaseInput
                  type="number"
                  :disabled="true"
                  :model-value="calculateOR"
                  name="operation_ratio"
                  placeholder="Operational Ratio ..."
                />
                <BaseFieldErrorMessage :msg="errors?.operation_ratio" />
              </BaseFieldSet>

              <BaseFieldSet label="Defected QTY" show-as-optional>
                <BaseInput
                  type="number"
                  :min="0"
                  :disabled="formState.isLoading || !formState.editable"
                  v-model="defect_qty"
                  name="defect_qty"
                  placeholder="Defected Quantities ..."
                />
                <BaseFieldErrorMessage :msg="errors?.defect_qty" />
              </BaseFieldSet>

              <BaseFieldSet label="Defection Mode" class="col-span-1" show-as-optional>
                <BaseSelect
                  :disabled="formState.isLoading || !formState.editable"
                  v-model="defectionInfoId"
                  name="defectionInfoId"
                  placeholder="Choose Defection Mode"
                  :values="allConfigs.defectionInfos"
                />
                <BaseFieldErrorMessage :msg="errors?.defection_info_id" />
              </BaseFieldSet>

              <BaseFieldSet label="Downtime Code" class="col-span-1" show-as-optional>
                <BaseSelect
                  :disabled="formState.isLoading || !formState.editable"
                  v-model="downtimeInfoId"
                  name="downtimeInfoId"
                  placeholder="Choose Downtime Code"
                  :values="allConfigs.downtimeInfos"
                />
                <BaseFieldErrorMessage :msg="errors?.downtime_info_id" />
              </BaseFieldSet>

              <BaseFieldSet label="Prod. Location" required class="col-span-1">
                <BaseSelect
                  :disabled="formState.isLoading || !formState.editable"
                  v-model="locationId"
                  name="locationId"
                  placeholder="Choose Prod. Location"
                  :values="allConfigs.locations"
                />
                <BaseFieldErrorMessage :msg="errors?.location_id" />
              </BaseFieldSet>

              <BaseFieldSet label="Prod. Status" required class="col-span-1">
                <BaseSelect
                  :disabled="formState.isLoading || !formState.editable"
                  v-model="status"
                  name="status"
                  placeholder="Choose Prod. Status"
                  :values="prodStatusOptions"
                />
                <BaseFieldErrorMessage :msg="errors?.status" />
              </BaseFieldSet>

              <BaseFieldSet label="Issue Detail" class="col-span-3" show-as-optional>
                <BaseTextArea
                  :disabled="formState.isLoading || !formState.editable"
                  name="remark"
                  v-model="remark"
                  placeholder="Please write about your issue here ..."
                  :rows="8"
                  :maxlength="500"
                />
                <BaseFieldErrorMessage :msg="errors?.remark" />
              </BaseFieldSet>
            </div>

            <div class="col-span-3 border-l border-gray-100 pt-4 pb-5">
              <RealtimieValidation
                :fields="[
                  { label: 'Location', isValid: isValidLocation },
                  { label: 'Process', isValid: isValidProcess },
                  { label: 'Project', isValid: isValidProject },
                  { label: 'Workorder', isValid: isValidWorkorder },
                  { label: 'Joborder', isValid: isValidJoborder },
                  { label: 'Line', isValid: isValidLineProcess },
                  { label: 'Shift', isValid: isValidShift },
                  { label: 'Actual Output', isValid: isValidOutputActual },
                  { label: 'Yield Output', isValid: isValidOutputYield },
                  { label: 'Operational Ratio', isValid: isValidOperationalRatio },
                  { label: 'CycleTime', isValid: isValidCycleTime },
                  { label: 'Defected QTY', isValid: isValidDefectQty },
                  { label: 'Downtime Minutes', isValid: isValidDowntimeMinute },
                  { label: 'Defected Info', isValid: isValidDefectionInfo },
                  { label: 'Downtime Mode', isValid: isValidDowntimeInfo },
                  { label: 'Status', isValid: isValidStatus },
                  { label: 'Start Time', isValid: isValidStartdatetime },
                  { label: 'End Time', isValid: isValidEnddatetime },
                  { label: 'Publish Date', isValid: isValidPublishDate },
                  { label: 'Issue Detail', isValid: isValidRemark },
                ]"
              />
            </div>
          </div>
        </div>
      </form>
    </FormUnsaveChangeWrapper>
  </PageLayoutContainer>
</template>
