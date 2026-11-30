export const hasSelectedRecipient = (recipientId?: string) => {
  const id = Number(recipientId);
  return Number.isInteger(id) && id > 0;
};
