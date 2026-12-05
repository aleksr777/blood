import { useEffect, useRef, useState } from 'react';
import styles from './site-navigation.module.css';

export type AppPage = 'protocol' | 'registration' | 'summary-request' | 'component-request';

type NavigationItem = {
  id: AppPage;
  href: string;
  label: string;
};

const items: NavigationItem[] = [
  {
    id: 'protocol',
    href: '#/protocol',
    label: 'Протокол трансфузии',
  },
  {
    id: 'registration',
    href: '#/registration',
    label: 'Лист регистрации трансфузий',
  },
  {
    id: 'component-request',
    href: '#/component-request',
    label: 'Заявка в трансфузиологический кабинет',
  },
  {
    id: 'summary-request',
    href: '#/summary-request',
    label: 'Направление на индивидуальный подбор',
  },
];

export const SiteNavigation = ({ current }: { current: AppPage }) => {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const dismissOutside = (event: Event) => {
      if (event.target instanceof Node && !panel.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('focusin', dismissOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <nav ref={panel} className={styles.panel} aria-label="Бланки">
      <div className={styles.heading}>Бланки</div>
      <button
        ref={trigger}
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls="form-links"
        onClick={() => setOpen(!open)}
      >
        Меню бланков
      </button>
      <div id="form-links" className={styles.links} data-open={open}>
        {items.map((item) =>
          item.id === current ? (
            <span key={item.id} className={styles.link} aria-current="page">
              {item.label}
            </span>
          ) : (
            <a
              key={item.id}
              href={item.href}
              onClick={() => setOpen(false)}
              className={styles.link}
            >
              {item.label}
            </a>
          ),
        )}
      </div>
    </nav>
  );
};
