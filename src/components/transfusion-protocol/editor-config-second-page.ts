import type { ProtocolBlockConfig } from './protocol-types';
import { compatibilityTestsConfig } from './editor-config-compatibility';
import { getMonitoringFields, MONITORING_PERIODS } from './monitoring-model';

const monitoringFields = MONITORING_PERIODS.flatMap(({ prefix, title }) =>
  getMonitoringFields(prefix).map((field) => ({ ...field, label: `${title}: ${field.label}` })),
);

export const secondPageBlockConfigs: ProtocolBlockConfig[] = [
  {
    id: 'selection',
    title: 'Индивидуальный подбор',
    size: 'large',
    fields: [
      { name: 'selectionStatus', label: 'selectionStatus' },
      {
        name: 'selectionOrganization',
        label: 'Медицинская организация, осуществившая индивидуальный подбор',
        wide: true,
      },
      { name: 'selectionDate', label: 'Дата исследования', type: 'date' },
      {
        name: 'responsiblePerson',
        label: 'Фамилия, имя, отчество ответственного лица',
        wide: true,
      },
      {
        name: 'compatibilityConclusion',
        label: 'Заключение',
      },
    ],
  },
  compatibilityTestsConfig,
  {
    id: 'complications',
    title: 'Реакции и осложнения',
    size: 'medium',
    fields: [
      { name: 'complicationsStatus', label: 'complicationsStatus' },
      { name: 'symptoms', label: 'Основные симптомы', type: 'textarea', wide: true },
      {
        name: 'severity',
        label: 'Степень тяжести',
        type: 'select',
        options: ['Средней степени тяжести', 'Тяжёлое', 'Крайне тяжёлое'],
        wide: true,
        required: true,
      },
    ],
  },
  {
    id: 'monitoring',
    title: 'Наблюдение за состоянием реципиента',
    size: 'medium',
    fields: monitoringFields,
  },
  {
    id: 'doctor',
    title: 'Персонал, осуществивший трансфузию',
    size: 'medium',
    fields: [
      { name: 'doctorName', label: 'ФИО врача', wide: true },
      {
        name: 'nurseName',
        label: 'ФИО мед. сестры / мед. брата (для заполнения "Лист регистрации трансфузий")',
        wide: true,
      },
    ],
  },
];
