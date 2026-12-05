import { RecipientActionButton } from '../transfusion-protocol/recipient-action-button';

type Props = {
  recipientName?: string;
  recipientAbo?: string;
  recipientRh?: string;
  currentRecipientAvailable?: boolean;
  onOpenCurrentRecipient?: () => void;
  onOpenRecipients: () => void;
  showRecipient?: boolean;
};

export const RecipientToolbar = ({
  recipientName = '',
  recipientAbo = '',
  recipientRh = '',
  currentRecipientAvailable = false,
  onOpenCurrentRecipient,
  onOpenRecipients,
  showRecipient = true,
}: Props) => {
  const name = recipientName.trim();
  const bloodGroup = [recipientAbo.trim(), recipientRh.trim()].filter(Boolean).join(' ');

  return (
    <div className="site-navigation-block">
      <div className="site-current-recipient-row">
        {showRecipient && (
          <button
            type="button"
            className={`current-recipient-summary${name ? '' : ' current-recipient-summary--empty'}`}
            title={name ? `Текущий реципиент: ${name}` : 'Текущий реципиент не выбран'}
            disabled={!currentRecipientAvailable}
            onClick={onOpenCurrentRecipient}
          >
            <span className="current-recipient-summary__label">Текущий реципиент:</span>
            {name ? (
              <>
                <strong className="current-recipient-summary__name">{name}</strong>
                {bloodGroup && (
                  <span className="current-recipient-summary__blood-group">{bloodGroup}</span>
                )}
              </>
            ) : (
              <span className="current-recipient-summary__empty">не выбран</span>
            )}
          </button>
        )}
        <RecipientActionButton action="database" compact onClick={onOpenRecipients} />
      </div>
    </div>
  );
};
