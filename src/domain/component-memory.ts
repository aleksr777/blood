export const rememberedComponentValue = ({
  memory,
  currentGroup,
  nextGroup,
  currentValue,
  editedValue,
}: {
  memory?: string;
  currentGroup: string;
  nextGroup: string;
  currentValue: string;
  editedValue: string;
}) => {
  let remembered: Record<string, string> = {};
  try {
    const parsed: unknown = JSON.parse(memory ?? '');
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      remembered = Object.fromEntries(
        Object.entries(parsed).filter(
          (entry): entry is [string, string] => typeof entry[1] === 'string',
        ),
      );
    }
  } catch {
    // Older drafts do not have a remembered value for each group.
  }
  if (currentGroup)
    remembered[currentGroup] = currentGroup === nextGroup ? editedValue : currentValue;
  const value =
    nextGroup === currentGroup
      ? editedValue
      : nextGroup
        ? (remembered[nextGroup] ?? '')
        : currentValue;
  return { value, memory: JSON.stringify(remembered) };
};
