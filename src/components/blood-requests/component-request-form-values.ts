import {
  hasCompleteBloodComponentSelection,
  selectedBloodComponentGroup,
} from '../../domain/blood-components';
import type { ComponentRequestFormValues } from './component-request-form';

export const visibleRequestComponentValues = (
  values: ComponentRequestFormValues,
): ComponentRequestFormValues => {
  const groupValues = values.indicationValues ?? {};
  const selectedGroup = selectedBloodComponentGroup(groupValues, values.requiredComponent);
  const selected = hasCompleteBloodComponentSelection(selectedGroup, values.requiredComponent);
  if (selected)
    return values.individualSelectionRequired === 'yes'
      ? values
      : { ...values, individualSelectionCode: '' };

  return {
    ...values,
    requiredComponent: '',
    componentCode: '',
    quantity: '',
    estimatedVolumeMl: '',
    transfusionIndicationCode: '',
    individualSelectionRequired: '',
    individualSelectionCode: '',
  };
};
