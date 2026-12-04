import type { ProtocolBlockConfig } from './protocol-types';

export const compatibilityTestsConfig: ProtocolBlockConfig = {
  id: 'compatibilityTests',
  title: 'Пробы на индивидуальную совместимость',
  size: 'xlarge',
  fields: [
    { name: 'componentGroup', label: 'componentGroup' },
    { name: 'reagentAntiASeries', label: 'Цоликлон анти-A: серия' },
    {
      name: 'reagentAntiAExpiration',
      label: 'Цоликлон анти-A: годен до',
      type: 'date',
      showToday: false,
    },
    { name: 'reagentAntiAManufacturer', label: 'Цоликлон анти-A: производитель' },
    { name: 'reagentAntiBSeries', label: 'Цоликлон анти-B: серия' },
    {
      name: 'reagentAntiBExpiration',
      label: 'Цоликлон анти-B: годен до',
      type: 'date',
      showToday: false,
    },
    { name: 'reagentAntiBManufacturer', label: 'Цоликлон анти-B: производитель' },
    { name: 'reagentAntiABSeries', label: 'Цоликлон анти-AB: серия' },
    {
      name: 'reagentAntiABExpiration',
      label: 'Цоликлон анти-AB: годен до',
      type: 'date',
      showToday: false,
    },
    { name: 'reagentAntiABManufacturer', label: 'Цоликлон анти-AB: производитель' },
    { name: 'reagentAntiDSeries', label: 'Цоликлон анти-D: серия' },
    {
      name: 'reagentAntiDExpiration',
      label: 'Цоликлон анти-D: годен до',
      type: 'date',
      showToday: false,
    },
    { name: 'reagentAntiDManufacturer', label: 'Цоликлон анти-D: производитель' },
    { name: 'reagentNames', label: 'Наименования реагентов', wide: true },
    { name: 'reagentSeries', label: '№ серии реагента' },
    {
      name: 'reagentExpiration',
      label: 'Срок годности реагента',
      type: 'date',
      showToday: false,
    },
    {
      name: 'confirmedRecipientAboResult',
      label: 'Подтверждена группа крови реципиента',
    },
    {
      name: 'confirmedDonorAboResult',
      label: 'Подтверждена группа крови донора',
    },
    {
      name: 'planeTestResult',
      label: 'Проба на плоскости',
    },
    {
      name: 'biologicalTestResult',
      label: 'Биологическая проба',
    },
  ],
};
