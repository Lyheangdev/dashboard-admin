interface IAsyncWrapper {
  manualHandleErrorCatch?: boolean;
  beginBloackHandler?: () => any;
  tryBlockHandler: () => Promise<void>;
  catchBlockHandler?: (err: unknown) => void;
  finallyBlockHandler?: () => void;
}

/**
 * @description: Purpose is to hide abstract of catch exception resolving
 * @Attendtion: Must call inside Setup Script
 */
export const writeAsyncWrapper = async ({
  manualHandleErrorCatch = false,
  ...options
}: IAsyncWrapper) => {
  const auth = useAuthStore();

  if (options?.beginBloackHandler) {
    const cb = options.beginBloackHandler();
    if (!Boolean(cb)) return;
  }

  try {
    await options.tryBlockHandler();
  } catch (err) {
    if (manualHandleErrorCatch && options?.catchBlockHandler) {
      options.catchBlockHandler(err);
      return;
    }
    //--- Internal resolve error
    const { type, msg, code } = responseErrorExtrator(err);
    showToast({
      type: 'error',
      message: `[${type}]::${code}`,
      description: msg,
    });
    if (code == '401' || code == '403') {
      auth.clearnAuth();
      return navigateTo(ROUTE.$auth('/login'), { replace: true });
    }
  } finally {
    options.finallyBlockHandler?.();
  }
};
