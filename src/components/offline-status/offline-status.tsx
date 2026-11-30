import { useEffect, useRef, useState } from 'react';
import { ensureOfflineReady } from './offline-readiness';
import styles from './offline-status.module.css';

type Status = 'preparing' | 'ready' | 'error' | 'unsupported';

export const OfflineStatus = () => {
  const [status, setStatus] = useState<Status>('preparing');
  const retryRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    if (!import.meta.env.PROD) return;
    if (!('serviceWorker' in navigator)) {
      setStatus('unsupported');
      return;
    }

    let mounted = true;
    let current: Status = 'preparing';
    const updateStatus = (next: Status) => {
      if (!mounted) return;
      current = next;
      setStatus(next);
    };
    const verify = async (registration: ServiceWorkerRegistration) => {
      try {
        if (await ensureOfflineReady(registration)) updateStatus('ready');
        else if (current !== 'ready') updateStatus('error');
      } catch (error) {
        console.warn('Не удалось проверить офлайн-копию.', error);
        if (current !== 'ready') updateStatus('error');
      }
    };
    const watchWorker = (worker: ServiceWorker, registration: ServiceWorkerRegistration) => {
      worker.addEventListener('statechange', () => {
        if (worker.state === 'activated') void verify(registration);
        if (worker.state === 'redundant' && !registration.active && current !== 'ready')
          updateStatus('error');
      });
    };
    const register = () => {
      updateStatus('preparing');
      void navigator.serviceWorker
        .register(`${import.meta.env.BASE_URL}sw.js`, {
          scope: import.meta.env.BASE_URL,
          updateViaCache: 'none',
        })
        .then((registration) => {
          if (registration.active) void verify(registration);
          if (registration.installing) watchWorker(registration.installing, registration);
          registration.addEventListener('updatefound', () => {
            if (registration.installing) watchWorker(registration.installing, registration);
          });
        })
        .catch((error: unknown) => {
          console.warn('Не удалось подготовить работу без сети.', error);
          if (current !== 'ready') updateStatus('error');
        });
    };
    retryRef.current = register;
    void navigator.serviceWorker.ready.then(verify);
    register();
    const retryOnline = () => {
      if (current === 'error') register();
    };
    window.addEventListener('online', retryOnline);
    return () => {
      mounted = false;
      window.removeEventListener('online', retryOnline);
    };
  }, []);

  if (!import.meta.env.PROD) return null;
  const label = {
    preparing: 'Сохраняем офлайн-версию…',
    ready: 'Работа без интернета доступна',
    error: 'Не удалось сохранить офлайн-версию',
    unsupported: 'Браузер не поддерживает работу без интернета',
  }[status];

  return (
    <div className={`${styles.status} ${styles[status]}`} role="status" aria-live="polite">
      <span className={styles.symbol} aria-hidden="true" />
      <span>{label}</span>
      {status === 'error' && (
        <button className={styles.retry} type="button" onClick={() => retryRef.current()}>
          Повторить
        </button>
      )}
    </div>
  );
};
