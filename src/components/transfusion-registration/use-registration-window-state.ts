import { isBoolean, useSessionState } from '../workspace-session/use-session-state';
import { useSavedDocumentList } from '../saved-document/saved-document-list';
import type { SavedDocumentReference } from '../saved-document/use-document-state';

export const useRegistrationWindowState = (record: SavedDocumentReference | null) => {
  const [registryOpen, setRegistryOpen] = useSessionState(
    'blood:ui:registration:registry',
    false,
    isBoolean,
  );
  const [returnToPatientDetails, setReturnToPatientDetails] = useSessionState(
    'blood:ui:registration:return-to-patient',
    false,
    isBoolean,
  );
  const [patientDetailsOpen, setPatientDetailsOpen] = useSessionState(
    'blood:ui:registration:patient',
    false,
    isBoolean,
  );
  const [tableEditorOpen, setTableEditorOpen] = useSessionState(
    'blood:ui:registration:table',
    false,
    isBoolean,
  );
  const savedList = useSavedDocumentList({
    kind: 'registration',
    record,
    open: registryOpen,
    onOpen: () => setRegistryOpen(true),
  });
  return {
    savedList,
    registryOpen,
    setRegistryOpen,
    returnToPatientDetails,
    setReturnToPatientDetails,
    patientDetailsOpen,
    setPatientDetailsOpen,
    tableEditorOpen,
    setTableEditorOpen,
  };
};
