import { isBoolean, useSessionState } from '../workspace-session/use-session-state';

export const useRequestWindowState = <T extends string>(kind: string, editors: readonly T[]) => {
  const [editor, setEditor] = useSessionState<T | null>(
    `blood:ui:${kind}:editor`,
    null,
    (value): value is T | null =>
      value === null || (typeof value === 'string' && editors.includes(value as T)),
  );
  const [registryOpen, setRegistryOpen] = useSessionState(
    `blood:ui:${kind}:registry`,
    false,
    isBoolean,
  );
  const [returnToRecipientEditor, setReturnToRecipientEditor] = useSessionState(
    `blood:ui:${kind}:return-to-recipient`,
    false,
    isBoolean,
  );
  return {
    editor,
    setEditor,
    registryOpen,
    setRegistryOpen,
    returnToRecipientEditor,
    setReturnToRecipientEditor,
  };
};
