export const useApiUrlBuilder = () => {
  const runtimeConfig = useRuntimeConfig();
  /**
   * @param uri
   * @example: uri='/admin/auth'
   * @returns string : full api url
   */
  function $url(uri: string): string {
    return `${runtimeConfig.public.apiBase}${uri}`;
  }

  return { $url, baseApiUrl: `${runtimeConfig.public.apiBase}` };
};
