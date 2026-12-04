import { useDocumentState } from '../saved-document/use-document-state';
import { clearRegistrationTable } from '../saved-document/working-form-cleanup';
import type { ProtocolValues } from '../transfusion-protocol/protocol-types';

export const useRegistrationDocument = () =>
  useDocumentState<ProtocolValues>(
    () => ({}),
    clearRegistrationTable,
    'blood:ui:registration:saved',
  );
