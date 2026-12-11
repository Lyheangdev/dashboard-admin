import { defineStore } from 'pinia';

interface IGlobalChannel {
  isOpen: boolean;
  title?: string | null;
  description?: string | null;
  email?: string | null;
  message?: string | null;
}

export const useGlobalChannel = defineStore('global-channel', {
  state: (): IGlobalChannel => ({
    isOpen: false,
    title: '',
    description: '',
    email: '',
    message: '',
  }),
  actions: {
    open(data: IGlobalChannel) {
      if (this.isOpen == data.isOpen) return;
      this.isOpen = data.isOpen;
      this.title = data.title;
      this.description = data.description;
      this.email = data.email;
      this.message = data.message;
    },
    close() {
      this.isOpen = false;
      this.title = '';
      this.description = '';
      this.email = '';
      this.message = '';
    },
  },
});
