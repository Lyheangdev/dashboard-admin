interface CustomFetchRequestOptions {
  key?: string;
  query?: Record<string, any>;
  server?: boolean;
}

export const useCustomFetch = <T>(
  uri: string,
  options: CustomFetchRequestOptions = { server: true },
) => {
  const auth = useAuthStore();
  const requestFetch = useRequestFetch();
  const { $url, $internalUrl } = useApiUrlBuilder();

  const result = useFetch<T>(Boolean(options?.server) ? $internalUrl(uri) : $url(uri), {
    $fetch: requestFetch,
    credentials: 'include',
    key: options?.key,
    query: options?.query,
    server: options?.server ?? true,
  });

  watch(
    result.error,
    async (err) => {
      if (!err) return;
      const { type, msg, code } = responseNuxtErrorExtrator(err as never);
      showToast({
        type: 'error',
        message: `[${type.toUpperCase()}]::${code}`,
        description: msg,
      });

      if (code == '401' || code == '403') {
        auth.clearnAuth();
        await navigateTo(ROUTE.$auth('/login'), { replace: true });
      }
    },
    { immediate: true },
  );

  return result;
};
