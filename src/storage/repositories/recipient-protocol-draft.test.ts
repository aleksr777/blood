// @vitest-environment jsdom
import { beforeEach, expect, it, vi } from 'vitest';
import {
  adoptCurrentRecipientFromValues,
  readCurrentRecipient,
  recipientProfileValuesForForms,
  switchCurrentRecipient,
} from './current-recipient';
import { loadProtocolDraft, saveProtocolDraft } from './protocol-draft';
import { loadRegistrationDraft } from './registration-draft';
import { database } from '../sqlite/database-client';
import { clearDeletedRecipientFromCurrentForms } from './recipient-deletion';
import { preserveRecipientProtocolDraft } from './recipient-protocol-draft';

vi.mock('../sqlite/database-client', () => ({
  database: {
    saveProtocolRecord: vi.fn(async () => ({})),
    saveRegistrationRecord: vi.fn(async () => ({})),
  },
}));
vi.mock('./protocol-draft', () => ({
  loadProtocolDraft: vi.fn(),
  saveProtocolDraft: vi.fn(),
}));
vi.mock('./registration-draft', () => ({
  loadRegistrationDraft: vi.fn(),
  saveRegistrationDraft: vi.fn(),
}));

beforeEach(() => window.localStorage.clear());

it('switches recipients and restores an incomplete protocol on return', async () => {
  const first = {
    id: 1,
    fullName: 'Первый реципиент',
    profile: {},
    protocolCount: 0,
    registrationCount: 0,
    componentRequestCount: 0,
    individualSelectionDirectionCount: 0,
  };
  const second = { ...first, id: 2, fullName: 'Второй реципиент' };
  const values = { ...recipientProfileValuesForForms(first), componentUnitNumber: '123456' };
  adoptCurrentRecipientFromValues(values);
  let protocolDraft: Awaited<ReturnType<typeof loadProtocolDraft>> = {
    values,
    protocolRecordId: null,
    updatedAt: Date.now(),
  };
  vi.mocked(loadProtocolDraft).mockImplementation(async () => protocolDraft);
  vi.mocked(saveProtocolDraft).mockImplementation(async (next) => {
    protocolDraft = next;
  });
  vi.mocked(loadRegistrationDraft).mockResolvedValue({
    values: {},
    registrationRecordId: null,
    updatedAt: 0,
  });

  const selected = await switchCurrentRecipient(second);
  expect(selected.changed).toBe(true);
  expect(readCurrentRecipient()?.id).toBe(second.id);
  expect(selected.protocolValues.componentUnitNumber).toBeUndefined();
  expect(window.localStorage.getItem('blood:recipient-protocol-draft:1')).toContain('123456');
  expect(database.saveProtocolRecord).not.toHaveBeenCalled();

  const restored = await switchCurrentRecipient(first);
  expect(restored.protocolValues.componentUnitNumber).toBe('123456');
  expect(readCurrentRecipient()?.id).toBe(first.id);
  expect(window.localStorage.getItem('blood:recipient-protocol-draft:1')).toBeNull();
});

it('removes a preserved protocol draft when its recipient is deleted', async () => {
  preserveRecipientProtocolDraft(5, { recipientId: '5', componentName: 'Эритроциты' });
  vi.mocked(loadProtocolDraft).mockResolvedValue({
    values: {},
    protocolRecordId: null,
    updatedAt: 0,
  });
  vi.mocked(loadRegistrationDraft).mockResolvedValue({
    values: {},
    registrationRecordId: null,
    updatedAt: 0,
  });

  await clearDeletedRecipientFromCurrentForms(5);
  expect(window.localStorage.getItem('blood:recipient-protocol-draft:5')).toBeNull();
});
