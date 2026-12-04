export const DEFAULT_RESULTS = {
  confirmedRecipientAboResult: 'Подтверждено',
  confirmedDonorAboResult: 'Подтверждено',
  planeTestResult: 'Совместимо',
  biologicalTestResult: 'Совместимо',
} as const;

export const RADIO_GROUPS = [
  {
    name: 'confirmedRecipientAboResult',
    label: 'Подтверждена группа крови реципиента',
    options: ['Подтверждено', 'Не подтверждено'],
  },
  {
    name: 'confirmedDonorAboResult',
    label: 'Подтверждена группа крови донора',
    options: ['Подтверждено', 'Не подтверждено'],
  },
  {
    name: 'planeTestResult',
    label: 'Проба на плоскости',
    options: ['Совместимо', 'Несовместимо'],
  },
  {
    name: 'biologicalTestResult',
    label: 'Биологическая проба',
    options: ['Совместимо', 'Несовместимо'],
  },
] as const;
