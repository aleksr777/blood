import { BoundedIntegerInput } from '../bounded-integer-input/bounded-integer-input';
import { indicationOptionsForComponent } from './component-request-447n';
import { TransfusionIndicationField } from './transfusion-indication-field';
import type { ComponentRequestDetailsValues } from './component-request-details-types';
import styles from './component-request-details-modal.module.css';

type Props = {
  group: string;
  values: ComponentRequestDetailsValues;
  indications: ReturnType<typeof indicationOptionsForComponent>;
  onChange: (values: Record<string, string>) => void;
};

export const ComponentRequestQuantityFields = ({ group, values, indications, onChange }: Props) => (
  <fieldset className={styles.selection}>
    <legend>Количество и показания к трансфузии</legend>
    <div className={styles.grid}>
      <label>
        <span>Количество, единиц (графа 7)</span>
        <BoundedIntegerInput
          name="quantity"
          min={1}
          max={99}
          value={values.quantity}
          onChange={(quantity) => onChange({ quantity })}
        />
      </label>
      <label>
        <span>Ориентировочный объём плазмы, мл (при необходимости)</span>
        <BoundedIntegerInput
          name="estimatedVolumeMl"
          min={1}
          max={9999}
          value={values.estimatedVolumeMl}
          onChange={(estimatedVolumeMl) => onChange({ estimatedVolumeMl })}
        />
      </label>
      <label className={styles.wide}>
        <span>Код показания к трансфузии (графа 8)</span>
        <TransfusionIndicationField
          group={group}
          indications={indications}
          value={values.transfusionIndicationCode}
          onChange={(next) => onChange({ transfusionIndicationCode: next })}
        />
      </label>
    </div>
  </fieldset>
);
