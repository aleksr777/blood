export const recipientFieldSessionKey = (dialog: 'new' | 'edit') =>
  `blood:ui:recipient-field:${dialog}:${window.location.hash}`;

export const resetRecipientFieldDialogState = () => {
  window.sessionStorage.removeItem(recipientFieldSessionKey('new'));
  window.sessionStorage.removeItem(recipientFieldSessionKey('edit'));
};
