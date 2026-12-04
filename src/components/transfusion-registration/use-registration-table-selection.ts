import { useEffect, useState } from 'react';
import { readSessionState } from '../workspace-session/use-session-state';
import type { RegistrationTransfusionRow } from './registration-transfusion-table';

export const useRegistrationTableSelection = (
  recipientId: number | null,
  initialRows: RegistrationTransfusionRow[],
  onClose: () => void,
) => {
  const key = `blood:ui:registration:table-selection:${recipientId ?? 'none'}`;
  const [selectedIds, setSelectedIds] = useState(
    () =>
      new Set(
        readSessionState(
          key,
          initialRows.map(({ protocolId }) => protocolId),
          (value): value is number[] =>
            Array.isArray(value) && value.every((id) => typeof id === 'number'),
        ),
      ),
  );
  useEffect(() => {
    window.sessionStorage.setItem(key, JSON.stringify([...selectedIds]));
  }, [key, selectedIds]);
  const close = () => {
    window.sessionStorage.removeItem(key);
    onClose();
  };
  return { selectedIds, setSelectedIds, close };
};
