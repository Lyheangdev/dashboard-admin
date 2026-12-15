import { ref, watch, onMounted, type Ref } from 'vue';

interface UseLocalStorageReturn<T> extends Ref<T> {
  remove: () => void;
  reset: () => void;
}

export function useLocalStorage<T>(key: string, defaultValue: T): UseLocalStorageReturn<T> {
  const data = ref(defaultValue) as Ref<T>;

  const read = (): T => {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : defaultValue;
    } catch {
      return defaultValue;
    }
  };

  const write = (value: T): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`[useLocalStorage] ${key}:`, error);
    }
  };

  const remove = (): void => {
    try {
      localStorage.removeItem(key);
    } catch {
      // Storage unavailable
    }
    data.value = defaultValue;
  };

  const reset = (): void => {
    data.value = defaultValue;
  };

  let ready = false;

  onMounted(() => {
    data.value = read();
    ready = true;
  });

  watch(
    data,
    (value) => {
      if (ready) write(value);
    },
    { deep: true },
  );

  return Object.assign(data, { remove, reset });
}
