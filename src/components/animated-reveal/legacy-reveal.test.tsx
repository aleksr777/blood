// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AnimatedReveal } from './animated-reveal';

const originalAnimate = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'animate');

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    () => new DOMRect(0, 0, 200, 64),
  );
  Reflect.deleteProperty(HTMLElement.prototype, 'animate');
  vi.stubGlobal('CSS', { supports: vi.fn(() => true) });
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  if (originalAnimate) Object.defineProperty(HTMLElement.prototype, 'animate', originalAnimate);
  else Reflect.deleteProperty(HTMLElement.prototype, 'animate');
});

const panel = (open: boolean) => (
  <AnimatedReveal open={open}>
    <button>Действие</button>
  </AnimatedReveal>
);

it('animates opening and closing with CSS when animate is unavailable', () => {
  const { rerender, container } = render(panel(false));
  rerender(panel(true));
  const root = container.querySelector<HTMLElement>('[data-animated-reveal]')!;
  expect(root.dataset.animating).toBe('true');
  expect(root.style.transition).toContain('height');
  expect(root.style.height).toBe('64px');
  expect(root.style.opacity).toBe('1');
  act(() => {
    vi.advanceTimersByTime(250);
  });
  expect(root.style.height).toBe('auto');
  expect(root.style.transition).toBe('');

  rerender(panel(false));
  expect(root.dataset.animating).toBe('true');
  expect(root.inert).toBe(true);
  expect(root.style.height).toBe('0px');
  expect(root.style.opacity).toBe('0');
  expect(screen.queryByRole('button')).toBeNull();
  expect(screen.getByText('Действие')).toBeDefined();
  act(() => {
    vi.advanceTimersByTime(250);
  });
  expect(screen.queryByText('Действие')).toBeNull();
  expect(root.style.transition).toBe('');
});

it('cancels the legacy closing timer when reopened before it completes', () => {
  const { rerender, container } = render(panel(true));
  const root = container.querySelector<HTMLElement>('[data-animated-reveal]')!;
  act(() => {
    vi.advanceTimersByTime(250);
  });
  rerender(panel(false));
  act(() => {
    vi.advanceTimersByTime(100);
  });
  rerender(panel(true));
  act(() => {
    vi.advanceTimersByTime(150);
  });
  expect(screen.getByRole('button')).toBeDefined();
  expect(root.dataset.animating).toBe('true');
  act(() => {
    vi.advanceTimersByTime(100);
  });
  expect(root.style.height).toBe('auto');
  expect(screen.getByRole('button')).toBeDefined();
});

it('uses CSS transitions if the browser exposes an incomplete animation API', () => {
  const cancel = vi.fn();
  Object.defineProperty(HTMLElement.prototype, 'animate', {
    configurable: true,
    value: vi.fn(() => ({ cancel })),
  });
  const { container } = render(panel(true));
  const root = container.querySelector<HTMLElement>('[data-animated-reveal]')!;
  expect(cancel).toHaveBeenCalled();
  expect(root.style.transition).toContain('height');
  act(() => {
    vi.advanceTimersByTime(250);
  });
  expect(root.style.height).toBe('auto');
});

it('does not animate when reduced motion sets the duration to zero', () => {
  const { rerender, container } = render(panel(false));
  const root = container.querySelector<HTMLElement>('[data-animated-reveal]')!;
  root.style.setProperty('--reveal-duration', '0ms');
  rerender(panel(true));
  expect(root.style.height).toBe('auto');
  expect(root.style.transition).toBe('');
  rerender(panel(false));
  expect(screen.queryByText('Действие')).toBeNull();
});
