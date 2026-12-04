import Modal from '../modal/modal';
import { RecipientHistorySection } from './recipient-input-sections';
import type { ProtocolValues } from './protocol-types';
import styles from './protocol-editor.module.css';

type Props = {
  values: ProtocolValues;
  savedDocument?: boolean;
  previousTransfusionSuggestion?: string;
  previousTransfusionSuggestionReady?: boolean;
  onChange: (values: ProtocolValues) => void | Promise<void>;
  onClose: () => void;
};

export const RecipientHistoryModal = ({
  values,
  savedDocument = false,
  previousTransfusionSuggestion,
  previousTransfusionSuggestionReady,
  onChange,
  onClose,
}: Props) => (
  <Modal title="Анамнез реципиента" onClose={onClose} className={styles.large}>
    <div className={styles.grid}>
      <RecipientHistorySection
        values={values}
        applyDefaults={!savedDocument}
        previousTransfusionSuggestion={
          savedDocument && previousTransfusionSuggestionReady === undefined
            ? ''
            : previousTransfusionSuggestion
        }
        previousTransfusionSuggestionReady={previousTransfusionSuggestionReady}
        onChange={(changes) => void onChange(changes)}
        showTitle={false}
      />
    </div>
  </Modal>
);
