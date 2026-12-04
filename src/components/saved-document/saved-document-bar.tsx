import ui from '../../styles/ui';
import type { SavedDocumentControls } from './use-document-state';
import { savedRecordDateTime } from './archive-record-date-time';
import styles from './saved-document-bar.module.css';

export const SavedDocumentBar = ({
  document,
  title,
  onReturnToList,
}: {
  document: SavedDocumentControls;
  title: string;
  onReturnToList?: () => void;
}) => {
  if (!document.record) return null;
  const editing = document.mode === 'edit';
  const savedAt = savedRecordDateTime(document.record);
  return (
    <div
      className={`${ui.infoNotice} ${styles.bar}`}
      aria-label={`${editing ? 'Редактирование' : 'Просмотр'}: ${title}`}
    >
      <div className={styles.documentInfo}>
        <strong>{title}</strong>
        {savedAt ? (
          <span className={styles.savedAt}>
            Сохранено: <time dateTime={savedAt.value}>{savedAt.label}</time>
          </span>
        ) : (
          <span className={styles.savedAt}>Дата сохранения не указана</span>
        )}
      </div>
      <div className={styles.actions}>
        {editing ? (
          <button
            type="button"
            className={`${ui.secondaryButton} ${ui.compactButton}`}
            onClick={document.cancel}
          >
            Отменить изменения
          </button>
        ) : (
          <button
            type="button"
            className={`${ui.primaryButton} ${ui.compactButton}`}
            onClick={document.edit}
          >
            Редактировать
          </button>
        )}
        {onReturnToList && (
          <button
            type="button"
            className={`${ui.secondaryButton} ${ui.compactButton}`}
            onClick={onReturnToList}
          >
            <span aria-hidden="true">←</span>К списку бланков
          </button>
        )}
        <button
          type="button"
          className={`${ui.secondaryButton} ${ui.compactButton}`}
          onClick={document.close}
        >
          <span aria-hidden="true">←</span>К созданию нового бланка
        </button>
      </div>
    </div>
  );
};
