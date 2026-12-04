import { AnimatedMessage } from '../animated-reveal/animated-message';
import ui from '../../styles/ui';
import { printPageLabel } from '../../domain/print-page-label';
import { useEffect, useState } from 'react';
import { SiteNavigation } from '../site-navigation/site-navigation';
import { WarningNotice } from '../warning-notice/warning-notice';
import { SavedDocumentBar } from '../saved-document/saved-document-bar';
import type { SavedDocumentControls } from '../saved-document/use-document-state';
import type { ProtocolValues } from './protocol-types';
type Props = {
  hasContent: boolean;
  document?: SavedDocumentControls;
  documentTitle?: string;
  transfusionValues?: ProtocolValues;
  onReturnToList?: () => void;
  status: string;
  warning: string;
  hemaconWarning: string;
  hemaconDateWarning: string;
  dangerWarning: string;
  bloodGroupWarning: string;
  bloodGroupWarningDismissible: boolean;
  onDismissBloodGroupWarning: () => void;
  componentUnitNumberWarning: string;
  onDismissComponentUnitNumberWarning: () => void;
  onClear: () => void;
  onOpenRegistry: () => void;
  onOpenCurrentRecipient: () => void;
  currentRecipientName: string;
  currentRecipientAbo: string;
  currentRecipientRh: string;
  currentRecipientAvailable: boolean;
  onSave: () => void;
  pageCount: number;
  onPrintPage: (pageIndex: number) => void;
};
export const ProtocolToolbar = ({
  hasContent,
  document,
  documentTitle = 'Протокол трансфузии',
  transfusionValues,
  onReturnToList,
  status,
  warning,
  hemaconWarning,
  hemaconDateWarning,
  dangerWarning,
  bloodGroupWarning,
  bloodGroupWarningDismissible,
  onDismissBloodGroupWarning,
  componentUnitNumberWarning,
  onDismissComponentUnitNumberWarning,
  onClear,
  onOpenRegistry,
  onOpenCurrentRecipient,
  currentRecipientName,
  currentRecipientAbo,
  currentRecipientRh,
  currentRecipientAvailable,
  onSave,
  pageCount,
  onPrintPage,
}: Props) => {
  const [showHemaconWarning, setShowHemaconWarning] = useState(false);
  // The date-order warning already has a permanent, non-dismissible notice.
  const visibleWarning =
    showHemaconWarning && (!hemaconDateWarning || !hemaconWarning.includes(hemaconDateWarning))
      ? hemaconWarning
      : '';
  const saveDisabled =
    !hasContent || document?.mode === 'view' || (document?.mode === 'edit' && !document.hasChanges);
  useEffect(() => {
    if (!visibleWarning) setShowHemaconWarning(false);
  }, [visibleWarning]);
  const runValidatedAction = (action: () => void) => {
    if (hemaconWarning) {
      setShowHemaconWarning(true);
      return;
    }
    setShowHemaconWarning(false);
    action();
  };

  return (
    <header className="app-header">
      <div className="toolbar-wrap">
        <SiteNavigation
          current="protocol"
          showRecipient={!document?.record}
          recipientName={currentRecipientName}
          recipientAbo={currentRecipientAbo}
          recipientRh={currentRecipientRh}
          currentRecipientAvailable={currentRecipientAvailable}
          onOpenCurrentRecipient={onOpenCurrentRecipient}
          onOpenRecipients={onOpenRegistry}
        />
        {document && (
          <SavedDocumentBar
            document={document}
            title={documentTitle}
            transfusionValues={transfusionValues}
            onReturnToList={onReturnToList}
          />
        )}
        <div className="print-actions" aria-label="Панель действий">
          {!document?.record && (
            <button
              type="button"
              className={`${ui.dangerButton} ${ui.toolbarButton} clear-button`}
              onClick={onClear}
              disabled={!hasContent}
            >
              Очистить бланк
            </button>
          )}
          <button
            type="button"
            className={`${ui.successButton} ${ui.toolbarButton} save-button`}
            onClick={() => runValidatedAction(onSave)}
            disabled={saveDisabled}
            aria-disabled={saveDisabled || Boolean(hemaconWarning)}
          >
            Сохранить
          </button>
          {Array.from({ length: pageCount }, (_, pageIndex) => (
            <button
              key={pageIndex}
              type="button"
              className={`${ui.primaryButton} ${ui.toolbarButton} print-button`}
              onClick={() => runValidatedAction(() => onPrintPage(pageIndex))}
              aria-disabled={Boolean(hemaconWarning)}
            >
              {printPageLabel(pageIndex + 1, pageCount)}
            </button>
          ))}
        </div>
        <WarningNotice
          className="toolbar-warning"
          message={visibleWarning}
          onDismiss={() => setShowHemaconWarning(false)}
        />
        <WarningNotice
          className="toolbar-warning"
          message={hemaconDateWarning}
          dismissible={false}
        />
        <AnimatedMessage message={status} className="toolbar-status" />
        <WarningNotice className="toolbar-danger-warning" message={dangerWarning} danger />
        <WarningNotice
          className="toolbar-blood-group-warning"
          message={bloodGroupWarning}
          dismissible={bloodGroupWarningDismissible}
          onDismiss={onDismissBloodGroupWarning}
        />
        <WarningNotice
          className="toolbar-component-unit-warning"
          message={componentUnitNumberWarning}
          onDismiss={onDismissComponentUnitNumberWarning}
        />
        <WarningNotice className="toolbar-warning" message={document?.record ? '' : warning} />
      </div>
    </header>
  );
};
