import type { ProtocolRecord } from '../../storage/repositories/recipients';
import { formatDate } from './protocol-types';
import { endsNextDay, parseIsoDate, parseTime } from './previous-transfusion-time';

export const describePreviousTransfusion = (record: ProtocolRecord) => {
  const { values } = record;
  const component = values.componentName?.trim() ?? '';
  const amount = values.amountMl?.trim() ?? '';
  const start = parseTime(values.startTime) ? values.startTime : '';
  const end = parseTime(values.endTime) ? values.endTime : '';
  const nextDay = endsNextDay(start, end);
  const date = parseIsoDate(values.transfusionDate);
  const endDate = date && nextDay ? new Date(date.year, date.month - 1, date.day + 1) : null;
  const endDateText = endDate
    ? `${String(endDate.getDate()).padStart(2, '0')}.${String(endDate.getMonth() + 1).padStart(2, '0')}.${endDate.getFullYear()} `
    : '';
  const time = start && end ? `${start}–${endDateText}${end}` : start || end;

  return `${formatDate(values.transfusionDate)}${time ? ` ${time}` : ''} — ${component}, ${amount} мл`;
};
