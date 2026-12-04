import { isClockTime, isIsoDate, transfusionOrderKey } from '../../domain/date-time';
import type { ProtocolRecord } from '../../storage/repositories/recipients';
import { formatDate } from '../transfusion-protocol/protocol-types';

type SavedRecord = { id: number; createdAt?: number; updatedAt?: number };

export const savedRecordTimestamp = ({ updatedAt, createdAt }: SavedRecord) =>
  [updatedAt, createdAt].find(
    (timestamp) =>
      typeof timestamp === 'number' &&
      Number.isFinite(timestamp) &&
      timestamp > 0 &&
      !Number.isNaN(new Date(timestamp).getTime()),
  ) ?? 0;

export const savedRecordDateTime = (record: SavedRecord) => {
  const timestamp = savedRecordTimestamp(record);
  if (!timestamp) return null;
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return {
    value: `${year}-${month}-${day}T${hours}:${minutes}`,
    label: `${formatDate(`${year}-${month}-${day}`)} ${hours}:${minutes}`,
  };
};

export const compareSavedRecords = (left: SavedRecord, right: SavedRecord) =>
  savedRecordTimestamp(right) - savedRecordTimestamp(left) || right.id - left.id;

export const protocolTransfusionDateTime = (values: Record<string, string>) => {
  const date = isIsoDate(values.transfusionDate) ? values.transfusionDate : '';
  const time = [values.startTime, values.endTime].find((value) => isClockTime(value));
  return {
    value: date && time ? `${date}T${time}` : undefined,
    label: date
      ? `${formatDate(date)} ${time || 'Время не указано'}`
      : time
        ? `Дата не указана · ${time}`
        : 'Дата и время трансфузии не указаны',
  };
};

const protocolDateTimeKey = ({ values }: ProtocolRecord) => {
  const date = values.transfusionDate;
  if (!isIsoDate(date)) return '';
  const time = [values.startTime, values.endTime].find((value) => isClockTime(value));
  return time ? transfusionOrderKey(date, time) : `${date}T`;
};

export const compareProtocolRecords = (left: ProtocolRecord, right: ProtocolRecord) =>
  protocolDateTimeKey(right).localeCompare(protocolDateTimeKey(left)) ||
  compareSavedRecords(left, right);
