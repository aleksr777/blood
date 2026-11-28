import type { Dispatch, ReactNode, SetStateAction } from 'react';
import { useOverlayDropdown } from './use-overlay-dropdown';
import styles from './protocol-editor.module.css';

type Props = {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  control: ReactNode;
  children: ReactNode;
  compact?: boolean;
  wrapOptions?: boolean;
  listboxLabel?: string;
};

export const DropdownField = ({
  open,
  setOpen,
  control,
  children,
  compact = false,
  wrapOptions = false,
  listboxLabel,
}: Props) => {
  const { rootRef, dropdownRef, dropdownState } = useOverlayDropdown(open, setOpen);

  return (
    <div ref={rootRef} className={styles.dropdownField}>
      {control}
      <div
        ref={dropdownRef}
        className={[
          styles.dropdownMenu,
          compact ? styles.dropdownMenuCompact : '',
          wrapOptions ? styles.dropdownMenuWrap : '',
        ]
          .filter(Boolean)
          .join(' ')}
        data-state={dropdownState}
        role={listboxLabel ? 'listbox' : undefined}
        aria-label={listboxLabel}
        aria-hidden={dropdownState !== 'open'}
      >
        {children}
      </div>
    </div>
  );
};
