export const parseIsoDate = (value?: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? '');
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }

  return { year, month, day };
};

export const parseTime = (value?: string) => {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value ?? '');
  if (!match) return null;

  return {
    hour: Number(match[1]),
    minute: Number(match[2]),
  };
};

export const endsNextDay = (start?: string, end?: string) => {
  const startTime = parseTime(start);
  const endTime = parseTime(end);
  return Boolean(
    startTime &&
    endTime &&
    endTime.hour * 60 + endTime.minute < startTime.hour * 60 + startTime.minute,
  );
};
