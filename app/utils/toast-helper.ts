import { toast } from '@yusufceng1z/ding-vue';

type ToastType = 'success' | 'error' | 'warning' | 'info' | 'success';

export const showToast = (opts: {
  message: string;
  type: ToastType;
  description?: string;
  duration?: number;
}) => {
  const { message, type, description, duration } = opts;

  switch (type) {
    case 'error':
      toast.error(message, {
        description: description,
        duration: duration ?? 3000,
        action: {
          label: 'Undo',
          onClick: () => ({ type: 'error', title: 'Restored' }),
        },
      });
      break;

    case 'info':
      toast.info(message, {
        description: description,
        duration: duration ?? 3000,
        action: {
          label: 'Undo',
          onClick: () => ({ type: 'info', title: 'Restored' }),
        },
      });
      break;

    case 'warning':
      toast.warning(message, {
        description: description,
        duration: duration ?? 3000,
        action: {
          label: 'Undo',
          onClick: () => ({ type: 'warning', title: 'Restored' }),
        },
      });
      break;

    case 'success':
    default:
      toast.success(message, {
        description: description,
        duration: duration ?? 3000,
        action: {
          label: 'Undo',
          onClick: () => ({ type: 'success', title: 'Restored' }),
        },
      });
      break;
  }
};
