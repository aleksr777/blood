import type { ProtocolRecord } from '../../storage/repositories/recipients';
import { describePreviousTransfusion } from './previous-transfusion-description';
import { endsNextDay, parseIsoDate, parseTime } from './previous-transfusion-time';

const HISTORY_DELAY_MS = 6 * 60 * 60 * 1000;

const hasCompleteComponentData = (record: ProtocolRecord) => {
  const { values } = record;

  return Boolean(
    values.componentName?.trim() &&
    values.amountMl?.trim() &&
    values.componentUnitNumber?.trim() &&
    values.expirationDate?.trim(),
  );
};

const getHistoryEligibleAt = (record: ProtocolRecord) => {
  const date = parseIsoDate(record.values.transfusionDate);
  if (!date) return null;

  const endTime = parseTime(record.values.endTime);
  const nextDay = endsNextDay(record.values.startTime, record.values.endTime);
  const transfusionEndedAt = endTime
    ? new Date(
        date.year,
        date.month - 1,
        date.day + Number(nextDay),
        endTime.hour,
        endTime.minute,
      ).getTime()
    : new Date(date.year, date.month - 1, date.day, 23, 59, 59, 999).getTime();

  return transfusionEndedAt + HISTORY_DELAY_MS;
};

const parseCutoff = (value?: string) => {
  if (!value) return null;
  const [datePart, timePart] = value.split('T');
  const date = parseIsoDate(datePart);
  if (!date) return null;
  // A direction has a date but no time field, so its whole day is eligible.
  if (!timePart) return new Date(date.year, date.month - 1, date.day, 23, 59, 59, 999).getTime();
  const time = parseTime(timePart);
  return time
    ? new Date(date.year, date.month - 1, date.day, time.hour, time.minute).getTime()
    : null;
};

export const buildPreviousTransfusionHistory = (
  records: ProtocolRecord[],
  asOf?: string,
  now = new Date(),
) => {
  const cutoff = parseCutoff(asOf) ?? now.getTime();

  return records
    .filter((record) => {
      const eligibleAt = getHistoryEligibleAt(record);
      return eligibleAt !== null && eligibleAt <= cutoff && hasCompleteComponentData(record);
    })
    .sort((left, right) => {
      const leftTime = getHistoryEligibleAt(left) ?? 0;
      const rightTime = getHistoryEligibleAt(right) ?? 0;
      return rightTime - leftTime;
    })
    .map(describePreviousTransfusion)
    .filter(Boolean)
    .join('\n');
};

export const getNextPreviousTransfusionEligibilityTime = (
  records: ProtocolRecord[],
  now = new Date(),
) => {
  const currentTime = now.getTime();
  const futureTimes = records.flatMap((record) => {
    if (!hasCompleteComponentData(record)) return [];
    const eligibleAt = getHistoryEligibleAt(record);
    return eligibleAt !== null && eligibleAt >= currentTime ? [eligibleAt] : [];
  });
  return futureTimes.length > 0 ? Math.min(...futureTimes) : null;
};
