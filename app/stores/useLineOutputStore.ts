import { defineStore } from 'pinia';
import type {
  ILineProcessFlat,
  ILineProcessOutputs,
  ILinesOutputs,
  IOuptus,
  IOutput,
  IProcess,
} from '~/shared/types/api.interface';
import { EPROD_STATUS } from '~/shared/utils/prod-status.enum';
import { getCurrentHour } from '~/utils/day';

interface ILines {
  isFetchingGeneralStats: boolean;
  lines: ILineProcessFlat[] | null;
  outputs: Map<string, IOutput> | null;
  processes: IProcess[] | null;
  activeProcess: IProcess | null;
}

export const useLineOutputStore = defineStore('lines-outputs', {
  state: (): ILines => ({
    isFetchingGeneralStats: false,
    lines: [],
    outputs: new Map(),
    processes: [],
    activeProcess: null,
  }),
  actions: {
    setLineProcesses(data: ILineProcessOutputs) {
      this.lines = data;
    },
    setOutputs(data: IOuptus) {
      this.outputs = new Map(
        (data || []).map((output) => [String(output?.line_process?.line_id), output]),
      );
    },
    setProcesses(data: IProcess[]) {
      this.processes = data;
    },
    setActiveProcess(process: IProcess | null) {
      this.activeProcess = process;
    },
    clearStore() {
      this.lines = [];
      this.outputs = new Map();
      this.processes = [];
      this.activeProcess = null;
    },
    async fetchLineOutputs(date?: string, filter_shift?: number) {
      const { $url } = useApiUrlBuilder();
      const today = Boolean(date) ? date : getIsoDate();
      const shift = Boolean(filter_shift) ? filter_shift : getSystemDetermineShift();

      console.log(`shift: ${shift} : ${getSystemDetermineShift()}`);
      console.log(`hour: ${getCurrentHour()}`);

      const process_id = this.activeProcess?.id;
      if (!process_id) return;

      this.outputs = new Map();

      try {
        /**
         * @Note: for today & shift will be determined by system automatically. for more detail
         * check utils time helper
         *
         * @description: Fetch each dashboard lines outputs
         */
        const requestParams = `?process_id=${process_id}&today=${today}&shift=${shift}`;
        const response = await $fetch<IApiSingleResponse<ILinesOutputs>>(
          $url(`/admin/config/lines-outputs${requestParams}`),
          { credentials: 'include' },
        );

        const data = response?.data;
        this.lines = data.line_processes || [];

        this.outputs = new Map(
          (data.outputs || [])
            ?.filter((output) => `${output.status}` != EPROD_STATUS.CLOSE)
            .map((output) => [String(output?.line_process?.line_id), output]),
        );
      } catch (e) {
        console.error(e);
      }
    },
  },
});
