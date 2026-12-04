import { useEffect } from 'react';
import type { ProtocolValues } from './protocol-types';
import { reconcilePreviousTransfusionText } from './previous-transfusion-text';

export const useReconcilePreviousTransfusion = ({
  values,
  suggestion,
  readOnly,
  onChange,
}: {
  values: ProtocolValues;
  suggestion: { text: string; ready: boolean };
  readOnly: boolean;
  onChange: (patch: ProtocolValues) => void;
}) => {
  const { text, ready } = suggestion;
  useEffect(() => {
    if (!ready || readOnly) return;
    const patch = reconcilePreviousTransfusionText(values, text);
    if (Object.keys(patch).length) onChange(patch);
  }, [values, text, ready, readOnly, onChange]);
};
