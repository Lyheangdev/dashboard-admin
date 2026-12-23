import type { IProcess } from '~/shared/types/api.interface';

//! This plugin run on server once when the application initialize at the first time, and run in client when hydration
export default defineNuxtPlugin(async () => {
  const runtimeConfig = useRuntimeConfig();
  const requestFetch = useRequestFetch();

  const lineOutput = useLineOutputStore();
  /**
   * @description: Fetch all process and set one process as active
   */
  if (import.meta.server) {
    // use apiInternalBase for server-side fetching
    const url = `${runtimeConfig.apiInternalBase}/admin/config/processes`;
    try {
      const response = await requestFetch<IApiSingleResponse<IProcess[]>>(`${url}`, {
        credentials: 'include',
      });

      if (!response?.status) throw new Error('Backend error!');

      if (!!response?.data?.length) {
        const process = response.data?.[0] ?? null;
        lineOutput.setProcesses(response.data);
        lineOutput.setActiveProcess(process);
      }
    } catch (err) {
      const { code } = responseErrorExtrator(err);
      console.error(code);
    }
  }
});
