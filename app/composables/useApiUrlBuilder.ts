export const useApiUrlBuilder = () => {
  const runtimeConfig = useRuntimeConfig();

  /**
   * @param uri
   * @example: uri='/admin/auth'
   * @returns string : full api url
   */
  function $url(uri: string): string {
    const apiBase = import.meta.server
      ? runtimeConfig.apiInternalBase
      : runtimeConfig.public.apiBase;

    return `${apiBase}${uri}`;
  }

  return { $url, baseApiUrl: `${runtimeConfig.public.apiBase}` };
};
