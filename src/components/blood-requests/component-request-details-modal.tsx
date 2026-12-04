import { BloodComponentSelector } from '../blood-component-selector/blood-component-selector';
import Modal from '../modal/modal';
import {
  hasCompleteCodedBloodComponentSelection,
  selectedBloodComponentGroup,
} from '../../domain/blood-components';
import type { ProtocolValues } from '../transfusion-protocol/protocol-types';
import type { ComponentRequestDetailsValues } from './component-request-details-types';
import { ComponentRequestQuantityFields } from './component-request-quantity-fields';
import { ComponentRequestIndividualSelectionFields } from './component-request-selection-fields';
import { requestComponentMemory } from './component-request-name-memory';
import { componentCatalogForGroup } from './component-request-catalog';
import { TRANSFUSION_INDICATIONS, indicationOptionsForComponent } from './component-request-447n';
import styles from './component-request-details-modal.module.css';

type Props = {
  values: ComponentRequestDetailsValues;
  onChange: (values: Record<string, string>) => void;
  onIndicationsChange: (values: ProtocolValues) => void;
  onClose: () => void;
};

export const ComponentRequestDetailsModal = ({
  values,
  onChange,
  onIndicationsChange,
  onClose,
}: Props) => {
  const group = selectedBloodComponentGroup(values.indicationValues, values.requiredComponent);
  const ready = hasCompleteCodedBloodComponentSelection(
    group,
    values.requiredComponent,
    values.componentCode,
  );
  const catalogOptions = componentCatalogForGroup(group);
  // Keep older saved requests readable even when a code is no longer selectable.
  const selectedCode = values.componentCode;
  const indications = indicationOptionsForComponent(values.componentCode, group);

  const selectComponent = ({ code, name }: { code: string; name: string }) => {
    const options = indicationOptionsForComponent(code, group);
    const memory = requestComponentMemory({
      values,
      currentGroup: group,
      nextGroup: group,
      name,
      code,
    });
    onIndicationsChange({
      componentNamesByGroup: memory.componentNamesByGroup,
      componentCodesByGroup: memory.componentCodesByGroup,
    });
    onChange({
      componentCode: code,
      requiredComponent: name,
      ...(values.transfusionIndicationCode &&
      TRANSFUSION_INDICATIONS.some((item) => item.code === values.transfusionIndicationCode) &&
      !options.some((item) => item.code === values.transfusionIndicationCode)
        ? { transfusionIndicationCode: '' }
        : {}),
    });
  };

  return (
    <Modal title="Компонент крови и показания" onClose={onClose} className={styles.modal}>
      <div className={styles.root}>
        <BloodComponentSelector
          group={group}
          lastSelectedGroup={values.indicationValues.lastSelectedComponentGroup}
          name={values.requiredComponent}
          inputName="requiredComponent"
          catalogOptions={catalogOptions}
          selectedCode={selectedCode}
          onCodedChange={selectComponent}
          onChange={({ group: nextGroup, name }) => {
            const memory = requestComponentMemory({
              values,
              currentGroup: group,
              nextGroup,
              name,
              code: values.componentCode,
            });
            const previousGroup = group || values.indicationValues.lastSelectedComponentGroup;
            const switched = Boolean(nextGroup && previousGroup && nextGroup !== previousGroup);
            onIndicationsChange({
              componentGroup: nextGroup,
              indicationComponent: nextGroup,
              lastSelectedComponentGroup: nextGroup || previousGroup,
              componentNamesByGroup: memory.componentNamesByGroup,
              componentCodesByGroup: memory.componentCodesByGroup,
            });
            onChange({
              requiredComponent: memory.requiredComponent,
              componentCode: memory.componentCode,
              ...(switched ? { transfusionIndicationCode: '' } : {}),
            });
          }}
        />

        {ready && (
          <>
            <fieldset className={styles.dependentFields} data-component-dependent>
              <ComponentRequestQuantityFields
                group={group}
                values={values}
                indications={indications}
                onChange={onChange}
              />
              <ComponentRequestIndividualSelectionFields values={values} onChange={onChange} />
            </fieldset>
            <p className={styles.note}>
              Коды показаний приведены по приложению № 18 к приказу № 447н. Выбор кода должен
              соответствовать клиническим данным реципиента.
            </p>
          </>
        )}
      </div>
    </Modal>
  );
};
