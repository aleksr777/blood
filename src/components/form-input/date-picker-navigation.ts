export const months = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

export const yearsPerPage = 20;
export const yearPageStart = (year: number) =>
  Math.floor((year - 1) / yearsPerPage) * yearsPerPage + 1;
