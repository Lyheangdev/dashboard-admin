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

interface ILines {
  isFetchingGeneralStats: boolean;
  lines: ILineProcessFlat[] | null;
  outputs: Map<string, IOutput> | null;
  processes: IProcess[] | null;
  activeProcess: IProcess | null;
}

export const useLineStore = defineStore('lines-outputs', {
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
    async fetchLineOutputs() {
      const { $url } = useApiUrlBuilder();
      const today = getIsoDate();
      const process_id = this.activeProcess?.id;

      if (!process_id) return;

      this.outputs = new Map();

      try {
        const response = await $fetch<IApiSingleResponse<ILinesOutputs>>(
          $url(`/admin/config/lines-outputs?process_id=${process_id}&today=${today}`),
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
