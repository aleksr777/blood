import type { ComponentProps } from 'react';
import { vi } from 'vitest';
import { RecipientHistoryPanel } from './recipient-history-panel';

export const recipient = {
  id: 1,
  fullName: 'Реципиент',
  profile: {},
  protocolCount: 2,
  registrationCount: 1,
  componentRequestCount: 1,
  individualSelectionDirectionCount: 1,
};
export const record = {
  id: 1,
  recipientId: 1,
  values: {
    transfusionDate: '2026-10-23',
    startTime: '09:15',
    endTime: '10:30',
    componentName: 'Эритроцитная взвесь лейкоредуцированная',
    amountMl: '300',
    componentUnitNumber: '761022 000456 36',
    doctorName: 'Петров А. Н.',
  },
  createdAt: 1,
  updatedAt: 1,
};
export const props = (): ComponentProps<typeof RecipientHistoryPanel> => ({
  recipient,
  records: [record, { ...record, id: 2, values: { transfusionDate: '2026-10-22' } }],
  registrationRecords: [record],
  componentRequestRecords: [
    {
      ...record,
      kind: 'component-request',
      values: { requiredComponent: 'Плазма свежезамороженная' },
    },
  ],
  individualSelectionDirectionRecords: [
    {
      ...record,
      kind: 'individual-selection-direction',
      values: { requiredComponent: 'Эритроцитная взвесь' },
    },
  ],
  onOpenRecord: vi.fn(),
  onOpenRegistrationRecord: vi.fn(),
  onOpenComponentRequestRecord: vi.fn(),
  onOpenIndividualSelectionDirectionRecord: vi.fn(),
  onEdit: vi.fn(),
  onDelete: vi.fn(),
  onDeleteRecord: vi.fn(),
  onDeleteRegistrationRecord: vi.fn(),
  onDeleteBloodRequestRecord: vi.fn(),
});
