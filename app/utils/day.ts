import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export const getToday = () => dayjs().format('dddd, MMM DD, YYYY');

export const getIsoDate = (): string => {
  return dayjs().format('YYYY-MM-DD');
};

export const formatUtcDate = (date: string): string => {
  const d = dayjs(date);
  return d.format('YYYY-MM-DD');
};

export const formatUtc = (
  dateUtc: string,
  technicalMode: 'modern' | 'technical' = 'modern',
): string => {
  const d = dayjs(dateUtc);
  return technicalMode === 'modern'
    ? d.format('MMM D, YYYY h:mm A')
    : d.format('YYYY-MM-DD HH:mm:ss');
};

export const timeAgo = (dateUtc: string) => {
  if (!dateUtc) return '';
  const parsed = dayjs(dateUtc);
  if (!parsed.isValid()) return '';
  return parsed.fromNow();
};

// --- generate time slot
export const generateTimeSlots = () => {
  const date = dayjs().format('YYYY-MM-DD');

  const periods = [
    { start: 8, end: 17 },
    { start: 20, end: 32 },
  ];

  return periods.flatMap(({ start, end }) =>
    Array.from({ length: end - start + 1 }, (_, i) => {
      const startTime = dayjs(`${date} 00:00:00`).add(start + i, 'hour');

      return {
        label: startTime.format('HH:mm'),
        time: startTime.format('YYYY-MM-DD HH:mm:ss'),
      };
    }),
  );
};
