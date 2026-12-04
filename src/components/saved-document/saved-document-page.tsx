import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';
import { SavedDocumentScope } from './saved-document-scope';
import type { SavedDocumentControls } from './use-document-state';

export const SavedDocumentPage = ({
  document,
  hasContent,
  onSave,
  children,
  ...props
}: ComponentPropsWithoutRef<'main'> & {
  document: Pick<SavedDocumentControls, 'mode' | 'hasChanges'>;
  hasContent: boolean;
  onSave: () => Promise<boolean>;
}) => {
  const saveState = useRef({
    canSave: hasContent && (document.mode === 'draft' || document.hasChanges),
    onSave,
  });
  const saving = useRef(false);
  saveState.current = {
    canSave: hasContent && (document.mode === 'draft' || document.hasChanges),
    onSave,
  };

  useEffect(() => {
    const afterPrint = () => {
      const { canSave, onSave } = saveState.current;
      if (!canSave || saving.current) return;
      saving.current = true;
      void Promise.resolve()
        .then(onSave)
        .catch((error: unknown) => console.error('Не удалось сохранить бланк после печати:', error))
        .finally(() => {
          saving.current = false;
        });
    };
    window.addEventListener('afterprint', afterPrint);
    return () => window.removeEventListener('afterprint', afterPrint);
  }, []);

  return (
    <SavedDocumentScope value={document.mode !== 'draft'}>
      <main {...props} data-document-mode={document.mode}>
        {children}
      </main>
    </SavedDocumentScope>
  );
};
