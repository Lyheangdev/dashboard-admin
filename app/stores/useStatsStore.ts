import { defineStore } from 'pinia';
import type { IGeneralStats } from '~/shared/types/api.interface';

interface IStats {
  isFetchingGeneralStats: boolean;
  generalStats: IGeneralStats | null;
}

export const useStatsStore = defineStore('stats', {
  state: (): IStats => ({
    isFetchingGeneralStats: false,
    generalStats: null,
  }),
  actions: {
    setStats(data: IGeneralStats) {
      this.generalStats = data;
    },
    clearStats() {
      this.generalStats = null;
    },
    async fetchStats() {
      const { $internalUrl } = useApiUrlBuilder();
      //--- prevent fetching already existed data
      if (this.generalStats) return;

      try {
        const response = await $fetch<IApiSingleResponse<IGeneralStats>>(
          $internalUrl('/admin/stats/general'),
          { credentials: 'include' },
        );

        const data = response?.data;
        this.generalStats = data;
      } catch (e) {
        console.error(e);
      }
    },
  },
});
