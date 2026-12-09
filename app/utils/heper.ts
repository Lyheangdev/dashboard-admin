import { capitalize } from 'vue';

export const formatNumber = (value: number) => {
  return new Intl.NumberFormat('en-US').format(value);
};

export const dbx = (value: number) => {
  return new Intl.NumberFormat('en-US').format(value);
};

export const debounce = <T extends (...args: any[]) => void>(fn: T, delay = 300) => {
  let timer: ReturnType<typeof setTimeout>;

  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

//--- Used with table
export function defineColumnFields<const T extends readonly string[]>(fields: T) {
  return fields;
}

//--- Used with table
export const isInteractiveElement = (target: EventTarget | null) => {
  if (!(target instanceof Element)) return false;
  return !!target.closest(
    'button, input, textarea, select, a, [role="button"], [contenteditable="true"]',
  );
};

//--- Build column display
export const buildColumnsDisplay = (
  cols: string[],
  options?: { exclude_id?: boolean; exclude_fields?: string[] },
) => {
  const { exclude_id = true, exclude_fields } = options || {};
  return cols.map((colKey) => ({
    label: colKey
      .split('_')
      .map((v) => capitalize(v))
      .join(' '),
    ckey: colKey,
    show: (colKey == 'id' && exclude_id) || exclude_fields?.includes(colKey) ? false : true,
  }));
};
