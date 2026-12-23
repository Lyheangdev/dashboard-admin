import type { IAuthUser } from '~/shared/types/api.interface';
import { useSummaryStore } from '~/stores/useSummaryYield';
//! This plugin run on server once when the application initialize at the first time, and run in client when hydration
export default defineNuxtPlugin(async () => {
  const runtimeConfig = useRuntimeConfig();
  const requestFetch = useRequestFetch();

  const { setUser, isAuthenticated, clearnAuth } = useAuthStore();
  const { clearStats } = useStatsStore();
  const { clear } = useSummaryStore();

  //-- Acquire to check with backend if current user is literally expired
  if (import.meta.server && !isAuthenticated) {
    // use apiInternalBase for server-side fetching
    const url = `${runtimeConfig.apiInternalBase}/auth/readme`;
    try {
      const response = await requestFetch<IApiSingleResponse<IAuthUser>>(url, {
        credentials: 'include',
      });

      if (!response?.status) throw new Error('Backend error!');

      setUser({
        id: response?.data?.id,
        email: response?.data?.email,
        bio: response?.data?.bio,
        full_name: response?.data?.full_name,
        code: response?.data?.code,
        profile_url: response?.data?.profile_url,
        isBanned: response?.data?.isBanned,
        status: response?.data?.status,
        role: response?.data?.role,
        permissions: response?.data?.permissions,
        views: response?.data?.views,
        resources: response?.data?.resources,
        created_at: response?.data?.created_at,
      });
    } catch (err) {
      const { code } = responseErrorExtrator(err);
      if (code == '401' || code == '403') {
        clearnAuth();
        clearStats();
        clear();
      }
    }
  }
});
