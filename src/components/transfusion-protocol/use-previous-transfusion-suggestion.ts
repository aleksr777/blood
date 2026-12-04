import { useEffect, useState } from 'react';
import { listProtocolRecords } from '../../storage/repositories/recipients';
import { normalizeComponentUnitNumber } from '../../domain/protocol-hemacon';
import {
  buildPreviousTransfusionHistory,
  getNextPreviousTransfusionEligibilityTime,
} from './previous-transfusion-history';

type Options = {
  recipientId?: string;
  recordId?: number | null;
  asOf?: string;
  componentUnitNumber?: string;
  refreshVersion?: number;
};

export const usePreviousTransfusionSuggestion = ({
  recipientId,
  recordId = null,
  asOf,
  componentUnitNumber,
  refreshVersion = 0,
}: Options) => {
  const [refreshToken, setRefreshToken] = useState(0);
  const [result, setResult] = useState({ key: '', text: '', failed: false });
  const key = JSON.stringify([
    recipientId,
    recordId,
    asOf,
    componentUnitNumber,
    refreshVersion,
    refreshToken,
  ]);
  const id = Number(recipientId);
  const available = Number.isFinite(id) && id > 0;

  useEffect(() => {
    if (!available) return;

    let active = true;
    let timer: number | undefined;
    void listProtocolRecords(id)
      .then((records) => {
        if (!active) return;
        const number = normalizeComponentUnitNumber(componentUnitNumber);
        const previous = records.filter(
          (record) =>
            record.id !== recordId &&
            (!number || normalizeComponentUnitNumber(record.values.componentUnitNumber) !== number),
        );
        const now = new Date();
        setResult({
          key,
          text: buildPreviousTransfusionHistory(previous, asOf, now),
          failed: false,
        });
        const eligibleAt = asOf ? null : getNextPreviousTransfusionEligibilityTime(previous, now);
        if (eligibleAt !== null) {
          timer = window.setTimeout(
            () => setRefreshToken((value) => value + 1),
            Math.min(Math.max(0, eligibleAt - Date.now() + 1), 2_147_483_647),
          );
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        setResult({ key, text: '', failed: true });
        console.error('Не удалось сформировать предложение по предыдущим трансфузиям:', error);
      });
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [available, id, recordId, componentUnitNumber, asOf, key]);

  return {
    text: available && result.key === key ? result.text : '',
    ready: available && result.key === key && !result.failed,
  };
};
