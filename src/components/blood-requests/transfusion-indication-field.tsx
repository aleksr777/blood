import { SavedOptionsField } from '../transfusion-protocol/saved-options-field';
import {
  formatTransfusionIndication,
  transfusionIndicationOptionCategory,
  TRANSFUSION_INDICATIONS,
} from './component-request-447n';

type Props = {
  group: string;
  indications: typeof TRANSFUSION_INDICATIONS;
  value: string;
  onChange: (value: string) => void;
};

export const TransfusionIndicationField = ({ group, indications, value, onChange }: Props) => {
  const selected = TRANSFUSION_INDICATIONS.find(({ code }) => code === value);
  const selectable =
    selected && !indications.some(({ code }) => code === selected.code)
      ? [selected, ...indications]
      : indications;
  const fixedOptions = selectable.map(formatTransfusionIndication);

  return (
    <SavedOptionsField
      key={group}
      name="transfusionIndicationCode"
      label="Код показания к трансфузии (графа 8)"
      category={transfusionIndicationOptionCategory(group)}
      fixedOptions={fixedOptions}
      value={selected ? formatTransfusionIndication(selected) : value}
      wrapOptions
      onChange={(next) =>
        onChange(
          TRANSFUSION_INDICATIONS.find((option) => formatTransfusionIndication(option) === next)
            ?.code ?? next,
        )
      }
    />
  );
};
