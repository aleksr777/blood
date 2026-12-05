import ui from '../../styles/ui';
import styles from './recipient-action-button.module.css';

const actions = {
  edit: ['Редактировать данные реципиента', ui.primaryButton],
  database: ['База данных реципиентов', `${ui.secondaryButton} ${styles.database}`],
  disconnect: ['Отменить выбор', `${ui.button} ${styles.disconnect}`],
  create: ['Новый реципиент', ui.successButton],
  select: ['Выбрать', ui.primaryButton],
  open: ['Открыть реципиента', ui.secondaryButton],
} as const;

export type RecipientMatchAction = 'select' | 'open';

type Props = {
  action: keyof typeof actions;
  compact?: boolean;
  disabled?: boolean;
  onClick: () => void;
};

export const RecipientActionButton = ({ action, compact, disabled, onClick }: Props) => {
  const [label, style] = actions[action];
  return (
    <button
      type="button"
      data-recipient-action={action}
      className={compact ? `${style} ${ui.compactButton}` : style}
      disabled={disabled}
      onClick={onClick}
    >
      {label}
    </button>
  );
};
