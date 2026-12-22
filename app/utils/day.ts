import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { ESHIFT } from '~/shared/utils/shift.enum';
import timezone from 'dayjs/plugin/timezone';

import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(relativeTime);

const SYSTEM_TIMEZONE = 'Asia/Phnom_Penh';
const DAY_SHIFT = parseInt(ESHIFT.DAY_SHIFT);
const NIGHT_SHIFT = parseInt(ESHIFT.NIGHT_SHIFT);

export const getToday = () => dayjs().tz(SYSTEM_TIMEZONE).format('dddd, MMM DD, YYYY');

export const getIsoDate = (): string => dayjs().tz(SYSTEM_TIMEZONE).format('YYYY-MM-DD');

export const getCurrentHour = () => dayjs().tz(SYSTEM_TIMEZONE).hour();

export const getSystemDetermineShift = (): number => {
  const currentHour = dayjs().tz(SYSTEM_TIMEZONE).hour();
  return currentHour <= 8 || currentHour > 20 ? NIGHT_SHIFT : DAY_SHIFT;
};

export const formatUtcDate = (date: string): string => {
  const d = dayjs(date);
  return d.format('YYYY-MM-DD');
};

export const getTime = (dt: string) => {
  return dayjs(dt).utcOffset(7).format('hh:mm A');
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
  const date = dayjs().tz(SYSTEM_TIMEZONE).format('YYYY-MM-DD');

  const periods = [
    { start: 8, end: 17 },
    { start: 20, end: 32 },
  ];

  return periods.flatMap(({ start, end }) =>
    Array.from({ length: end - start + 1 }, (_, i) => {
      const startTime = dayjs.tz(`${date} 00:00:00`, SYSTEM_TIMEZONE).add(start + i, 'hour');

      return {
        label: startTime.format('HH:mm'),
        time: startTime.format('YYYY-MM-DD HH:mm:ss'),
      };
    }),
  );
};
