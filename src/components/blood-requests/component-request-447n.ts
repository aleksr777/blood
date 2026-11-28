// Codes and indications for Appendix No. 17, completed under Appendix No. 18
// to Ministry of Health Order No. 447n of 18 May 2026.
import { COMPONENT_CODES } from './component-request-catalog';
import { isClockTime, isIsoDate, splitLocalDateTime } from '../../domain/date-time';

export { COMPONENT_CODES } from './component-request-catalog';

type IndicationOption = { code: string; label: string; type: keyof typeof COMPONENT_CODES };

export const TRANSFUSION_INDICATIONS: IndicationOption[] = [
  { code: '1.1', type: 'erythrocytes', label: 'Анемия в стационаре, Hb < 80 г/л' },
  { code: '1.2', type: 'erythrocytes', label: 'Анемия в дневном стационаре, Hb < 90 г/л' },
  {
    code: '1.3',
    type: 'erythrocytes',
    label: 'Симптомная анемия при аутоиммунной гемолитической анемии',
  },
  { code: '1.4', type: 'erythrocytes', label: 'Врожденная гемолитическая анемия, Hb < 100 г/л' },
  { code: '2.1', type: 'platelets', label: 'Тромбоциты < 20 × 10⁹/л, инвазивное вмешательство' },
  { code: '2.2', type: 'platelets', label: 'Тромбоциты < 50 × 10⁹/л, операция' },
  { code: '2.3', type: 'platelets', label: 'Тромбоциты < 70 × 10⁹/л, высокий риск кровотечения' },
  { code: '2.4', type: 'platelets', label: 'Тромбоциты < 80 × 10⁹/л, эпидуральная анестезия' },
  { code: '2.5', type: 'platelets', label: 'Тромбоциты < 100 × 10⁹/л, нейрохирургия' },
  {
    code: '2.6',
    type: 'platelets',
    label: 'Тромбоциты < 50 × 10⁹/л, острый промиелоцитарный лейкоз',
  },
  { code: '2.7', type: 'platelets', label: 'Тромбоциты < 10 × 10⁹/л' },
  { code: '2.8', type: 'platelets', label: 'Геморрагический синдром' },
  { code: '3.1', type: 'cryoprecipitate', label: 'Фибриноген < 1,5 г/л при кровотечении' },
  { code: '3.2', type: 'cryoprecipitate', label: 'Фибриноген < 1 г/л' },
  { code: '4.1', type: 'plasma', label: 'Фибриноген < 1,5 г/л при кровотечении' },
  { code: '4.2', type: 'plasma', label: 'Фибриноген < 1 г/л' },
  {
    code: '4.3',
    type: 'plasma',
    label: 'Активность факторов свертывания ≤ 50%, нет концентрата фактора',
  },
  { code: '5', type: 'cryosupernatant', label: 'ТТП или ингибитор фактора VIII' },
  { code: '6', type: 'granulocytes', label: 'Нейтрофилы < 0,5 × 10⁹/л' },
];

export const transfusionIndicationOptionCategory = (group: string) =>
  `componentRequestTransfusionIndication:${group || 'unselected'}`;

export const formatTransfusionIndication = ({
  code,
  label,
}: Pick<IndicationOption, 'code' | 'label'>) => `${code} — ${label}`;

export const INDIVIDUAL_SELECTION_REASON_CATEGORY = 'individualSelectionReason';

export const INDIVIDUAL_SELECTION_INDICATIONS = [
  { code: '1', label: 'Гемолитические посттрансфузионные осложнения' },
  { code: '2', label: 'Беременность с признаками гемолитической болезни новорожденного' },
  { code: '3', label: 'Аллоиммунные антитела к эритроцитам' },
  { code: '4', label: 'Аутоиммунные антитела к эритроцитам' },
  { code: '5', label: 'Положительные пробы на индивидуальную совместимость' },
  { code: '6', label: 'Множественные трансфузии' },
  { code: '7', label: 'Возраст до 4 месяцев' },
  { code: '8', label: 'Две и более безрезультатные трансфузии тромбоцитов' },
] as const;

export const componentTypeForCode = (code: string) =>
  (
    Object.entries(COMPONENT_CODES) as Array<[keyof typeof COMPONENT_CODES, readonly string[]]>
  ).find(([, codes]) =>
    codes.some((item) => item.toUpperCase() === code.trim().toUpperCase()),
  )?.[0] ?? null;

export const indicationOptionsForComponent = (code: string, group: string) => {
  const type = componentTypeForCode(code);
  if (type) return TRANSFUSION_INDICATIONS.filter((item) => item.type === type);
  if (group === 'erythrocytes' || group === 'platelets' || group === 'granulocytes')
    return TRANSFUSION_INDICATIONS.filter((item) => item.type === group);
  if (group === 'plasma-cryo')
    return TRANSFUSION_INDICATIONS.filter((item) =>
      ['plasma', 'cryoprecipitate', 'cryosupernatant'].includes(item.type),
    );
  return TRANSFUSION_INDICATIONS;
};

export const restoreRequestDateTime = (value: string, legacyDate: string, explicit: string) =>
  value || (explicit ? '' : legacyDate);

export const formatRequestDateTime = (value: string) => {
  const [date, time] = splitLocalDateTime(value);
  const formattedDate = isIsoDate(date) ? date.split('-').reverse().join('.') : '';
  const formattedTime = isClockTime(time) ? time.slice(0, 5) : '';
  return [formattedDate, formattedTime].filter(Boolean).join(' ');
};

export const formatRequestedQuantity = (units: string, volumeMl: string) =>
  [units ? `${units} ед.` : '', volumeMl ? `≈ ${volumeMl} мл` : ''].filter(Boolean).join(', ');

export const individualSelectionReasonLabel = (value: string) =>
  INDIVIDUAL_SELECTION_INDICATIONS.find(({ code }) => code === value)?.label ?? value;
