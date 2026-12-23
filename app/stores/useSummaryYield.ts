import type { ISummaryTotalYield, ISummaryYield } from '~/shared/types/api.interface';

interface ISummaryStore {
  isFetching: boolean;
  summary_yield_day_shift: ISummaryYield[] | null;
  summary_yield_night_shift: ISummaryYield[] | null;
}

export const useSummaryStore = defineStore('summary-yield', {
  state: (): ISummaryStore => ({
    isFetching: false,
    summary_yield_day_shift: [],
    summary_yield_night_shift: [],
  }),
  getters: {
    process_labels: (state) => (state.summary_yield_day_shift || []).map((z) => z?.process_name),
    day_shift_yeilds: (state) =>
      (state.summary_yield_day_shift || []).map((x) => ({
        y: parseFloat(x.overall_yield),
        color: '#51a2ff',
      })),
    night_shift_yields: (state) =>
      (state.summary_yield_night_shift || []).map((y) => ({
        y: parseFloat(y.overall_yield),
        color: '#155dfc',
      })),
  },
  actions: {
    setSummaryDayShift(data: ISummaryYield[] | null) {
      this.summary_yield_day_shift = data;
    },
    setSummaryNightShift(data: ISummaryYield[] | null) {
      this.summary_yield_night_shift = data;
    },
    clear() {
      this.summary_yield_day_shift = [];
      this.summary_yield_night_shift = [];
    },
    /**
     * @description: Fetch summary yield
     */
    async fetchSummaryYields() {
      const summaryYield = useSummaryStore();
      const { $internalUrl } = useApiUrlBuilder();

      try {
        const response = await $fetch<IApiSingleResponse<ISummaryTotalYield>>(
          `${$internalUrl('/admin/config/summary-yields')}`,
          { credentials: 'include' },
        );

        if (!response?.status) throw new Error('Backend error!');

        summaryYield.setSummaryDayShift(response?.data?.day);
        summaryYield.setSummaryNightShift(response?.data?.night);
      } catch (err) {
        const { code } = responseErrorExtrator(err);
        console.error(code);
      }
    },
  },
});
