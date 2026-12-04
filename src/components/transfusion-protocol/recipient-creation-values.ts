import type { ProtocolValues } from './protocol-types';

const VISIBLE_FIELDS = [
  'recipientBirthDate',
  'recipientSex',
  'medicalRecordNumber',
  'department',
  'diagnosis',
] as const;

export const recipientCreationValues = (values: ProtocolValues, name: string): ProtocolValues => ({
  ...Object.fromEntries(
    VISIBLE_FIELDS.filter((field) => field in values).map((field) => [field, values[field]]),
  ),
  recipientName: name,
});
