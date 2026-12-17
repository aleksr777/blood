// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import Modal from './modal';

vi.mock('./use-modal-auto-height', () => ({ useModalAutoHeight: vi.fn() }));
vi.mock('./modal-scroll-lock', () => ({
  addOpenDialog: vi.fn(),
  removeOpenDialog: vi.fn(),
}));
vi.mock('./modal-scroll-guards', () => ({ bindModalScrollGuards: () => () => undefined }));

const originalShow = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal');
const originalClose = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'close');

beforeEach(() => {
  vi.useFakeTimers();
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.removeAttribute('open');
    },
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
  if (originalShow) Object.defineProperty(HTMLDialogElement.prototype, 'showModal', originalShow);
  else Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
  if (originalClose) Object.defineProperty(HTMLDialogElement.prototype, 'close', originalClose);
  else Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
});

const finishAnimation = () => {
  act(() => {
    vi.advanceTimersByTime(400);
  });
};

it('keeps the modal open after clicks on the backdrop and content', () => {
  const close = vi.fn();
  render(
    <Modal title="Проверка" onClose={close}>
      <input aria-label="Поле" defaultValue="Черновик" />
    </Modal>,
  );
  finishAnimation();
  fireEvent.click(screen.getByRole('dialog'));
  fireEvent.click(screen.getByLabelText('Поле'));
  finishAnimation();
  expect(close).not.toHaveBeenCalled();
  expect((screen.getByLabelText('Поле') as HTMLInputElement).value).toBe('Черновик');
});

it.each(['Готово', 'Close modal'])('closes with %s once after the closing animation', (name) => {
  const close = vi.fn();
  render(<Modal title="Проверка" onClose={close} />);
  fireEvent.click(screen.getByRole('button', { name }));
  fireEvent.click(screen.getByRole('button', { name }));
  expect(close).not.toHaveBeenCalled();
  finishAnimation();
  expect(close).toHaveBeenCalledOnce();
});

it('preserves Escape dismissal like rao', () => {
  const close = vi.fn();
  render(<Modal title="Проверка" onClose={close} />);
  fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
  finishAnimation();
  expect(close).toHaveBeenCalledOnce();
});

it('does not dismiss a busy modal', () => {
  const close = vi.fn();
  render(<Modal title="Проверка" onClose={close} dismissible={false} />);
  expect(screen.queryByRole('button', { name: 'Готово' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Close modal' })).toBeNull();
  fireEvent.click(screen.getByRole('dialog'));
  fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
  finishAnimation();
  expect(close).not.toHaveBeenCalled();
});
