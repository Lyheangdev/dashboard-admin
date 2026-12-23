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

  function $internalUrl(uri: string): string {
    return `${runtimeConfig.public.apiInternalBase}${uri}`;
  }

  return { $url, $internalUrl, baseApiUrl: `${runtimeConfig.public.apiBase}` };
};
