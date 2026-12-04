import { rememberedComponentValue } from '../../domain/component-memory';
import type { ComponentRequestDetailsValues } from './component-request-details-types';

export const requestComponentMemory = ({
  values,
  currentGroup,
  nextGroup,
  name,
  code,
}: {
  values: ComponentRequestDetailsValues;
  currentGroup: string;
  nextGroup: string;
  name: string;
  code: string;
}) => {
  const rememberedName = rememberedComponentValue({
    memory: values.indicationValues.componentNamesByGroup,
    currentGroup,
    nextGroup,
    currentValue: values.requiredComponent,
    editedValue: name,
  });
  const rememberedCode = rememberedComponentValue({
    memory: values.indicationValues.componentCodesByGroup,
    currentGroup,
    nextGroup,
    currentValue: values.componentCode,
    editedValue: code,
  });
  return {
    requiredComponent: rememberedName.value,
    componentCode: rememberedCode.value,
    componentNamesByGroup: rememberedName.memory,
    componentCodesByGroup: rememberedCode.memory,
  };
};
