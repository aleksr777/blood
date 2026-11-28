import { formatRecipientAge } from '../transfusion-protocol/recipient-demographics';
import type { ProtocolValues } from '../transfusion-protocol/protocol-types';

export const registrationRecipientAge = (
  values: ProtocolValues,
  saved: boolean,
  savedDate?: string,
) =>
  saved
    ? (values.recipientAge ??
      (savedDate ? formatRecipientAge(values.recipientBirthDate, savedDate) : ''))
    : formatRecipientAge(values.recipientBirthDate);
