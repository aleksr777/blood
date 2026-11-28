const forms: Record<string, readonly [string, string, string]> = {
  recipientPregnanciesCount: ['беременность', 'беременности', 'беременностей'],
  recipientBirthsCount: ['роды', 'родов', 'родов'],
  recipientSpontaneousAbortionsCount: [
    'самопроизвольный аборт',
    'самопроизвольных аборта',
    'самопроизвольных абортов',
  ],
};

export const obstetricCountForm = (name: string, value: string) => {
  const variants = forms[name];
  if (!variants || !/^\d+$/.test(value)) return '';
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 1) return '';
  const lastTwo = number % 100;
  const last = number % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return variants[2];
  return last === 1 ? variants[0] : last >= 2 && last <= 4 ? variants[1] : variants[2];
};
