import { onScopeDispose } from 'vue';

export function useBroadcastChannel<T>(name: string) {
  let channel: BroadcastChannel | null = null;
  let closed = false;

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(name);
    }
  } catch {
    // BroadcastChannel unavailable
  }

  const send = (message: T): void => {
    if (closed || !channel) return;

    try {
      channel.postMessage(message);
    } catch (error) {
      console.error('[BroadcastChannel]', error);
    }
  };

  const onMessage = (callback: (data: T) => void) => {
    if (closed || !channel) return () => {};

    const handler = (event: MessageEvent<T>) => {
      callback(event.data);
    };

    channel.addEventListener('message', handler);

    return () => channel?.removeEventListener('message', handler);
  };

  const close = (): void => {
    if (closed) return;

    closed = true;
    channel?.close();
    channel = null;
  };

  onScopeDispose(close);

  return { send, onMessage, close };
}
