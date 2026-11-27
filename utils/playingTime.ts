export const parsePlayingTimeMinutes = (time: string | number | undefined): number => {
  if (typeof time === 'number') return Number.isFinite(time) ? time / 60 : 0;
  if (!time) return 0;

  const parts = time.split(':');
  if (parts.length === 2) {
    const minutes = Number.parseInt(parts[0], 10) || 0;
    const seconds = Number.parseInt(parts[1], 10) || 0;
    return minutes + seconds / 60;
  }

  return Number.parseFloat(time) || 0;
};

export const formatPlayingTime = (time: string | number | undefined): string => {
  if (time === undefined || time === null || time === '') return '0:00';
  if (typeof time === 'string') return time;
  if (!Number.isFinite(time)) return '0:00';

  const totalSeconds = Math.max(0, Math.round(time));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
};
