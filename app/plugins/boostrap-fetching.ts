import type { IProcess, ISummaryTotalYield } from '~/shared/types/api.interface';
import { useSummaryStore } from '~/stores/useSummaryYield';

//! This plugin run on server once when the application initialize at the first time, and run in client when hydration
export default defineNuxtPlugin(async () => {
  const runtimeConfig = useRuntimeConfig();
  const requestFetch = useRequestFetch();

  const line = useLineStore();
  const summaryYield = useSummaryStore();

  //-- Acquire processes config
  if (import.meta.server) {
    try {
      const response = await requestFetch<IApiSingleResponse<IProcess[]>>(
        `${runtimeConfig.public.apiBase}/admin/config/processes`,
        { credentials: 'include' },
      );

      if (!response?.status) throw new Error('Backend error!');

      if (!!response?.data?.length) {
        const process = response.data?.[0] ?? null;
        line.setProcesses(response.data);
        line.setActiveProcess(process);
      }
    } catch (err) {
      //   const { code } = responseErrorExtrator(err);
    }

    // -- Acquire summary yield
    try {
      const response = await requestFetch<IApiSingleResponse<ISummaryTotalYield>>(
        `${runtimeConfig.public.apiBase}/admin/config/summary-yields`,
        { credentials: 'include' },
      );

      if (!response?.status) throw new Error('Backend error!');

      summaryYield.setSummaryDayShift(response?.data?.day);
      summaryYield.setSummaryNightShift(response?.data?.night);
    } catch (err) {}
  }
});
