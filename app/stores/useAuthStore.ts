import { defineStore } from 'pinia';
import type { IUserStore } from '~/shared/types/api.interface';

interface SseOptions {
  isConnected: boolean;
  isError?: boolean;
  title?: string;
  subtitle?: string;
}

interface IAuthState {
  sse: SseOptions;
  user: IUserStore | null;
  isAuthenticated: boolean;
}

export const useAuthStore = defineStore('auth', {
  state: (): IAuthState => ({
    sse: { isConnected: false, isError: false, title: '', subtitle: '' },
    user: null,
    isAuthenticated: false,
  }),
  getters: {
    fullName: (state): string => {
      if (!state?.user) return '';
      return state?.user?.full_name || '';
    },
  },
  actions: {
    setUser(user: IUserStore) {
      this.user = user;
      this.isAuthenticated = true;
    },
    clearnAuth() {
      this.user = null;
      this.isAuthenticated = false;
    },
    updateSseStatus(opt: SseOptions) {
      this.sse.isConnected = opt?.isConnected;
      this.sse.isError = opt?.isError ?? false;
      this.sse.title = opt?.title;
      this.sse.subtitle = opt?.subtitle;
    },
    clearSseStatus() {
      this.sse.isConnected = false;
      this.sse.isError = false;
      this.sse.title = '';
      this.sse.subtitle = '';
    },
  },
});
