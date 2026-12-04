// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { RecipientNewModal } from './recipient-new-modal';

vi.mock('../modal/modal', () => ({
  default: ({ children, onClose }: { children: ReactNode; onClose: () => void }) => (
    <section>
      {children}
      <button onClick={onClose}>Закрыть окно</button>
    </section>
  ),
  ModalDismissButton: ({ children }: { children: ReactNode }) => <button>{children}</button>,
}));
beforeEach(() => window.sessionStorage.clear());
afterEach(cleanup);

it('retains the unsaved recipient name on reload and clears it after an explicit close', () => {
  const props = { onClose: vi.fn(), onCreate: vi.fn(), onExisting: vi.fn() };
  const first = render(<RecipientNewModal {...props} />);
  const name = () =>
    screen.getByRole('textbox', { name: 'Фамилия, имя, отчество' }) as HTMLInputElement;
  fireEvent.change(name(), { target: { value: 'Иванов Иван' } });
  first.unmount();
  const restored = render(<RecipientNewModal {...props} />);
  expect(name().value).toBe('Иванов Иван');
  fireEvent.click(screen.getByRole('button', { name: 'Закрыть окно' }));
  restored.unmount();
  render(<RecipientNewModal {...props} />);
  expect(name().value).toBe('');
});
