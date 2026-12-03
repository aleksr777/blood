// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import {
  navigate,
  openRequest,
  openDirection,
  renderApp,
  requestKey,
  directionKey,
  readDraft,
} from './component-selection.fixture';

it('reopens the component request editor with entered values after a page remount', async () => {
  const app = renderApp();
  await navigate('Заявка в трансфузиологический кабинет', 'component-request');
  openRequest();
  const input = screen.getByRole('textbox', { name: 'Идентификационный код (графа 6)' });
  fireEvent.change(input, { target: { value: 'Свой компонент' } });
  await waitFor(() => expect(readDraft(requestKey).requiredComponent).toBe('Свой компонент'));
  app.unmount();
  renderApp();
  const restored = await screen.findByRole('dialog', { name: 'Компонент крови и показания' });
  expect(
    (
      within(restored).getByRole('textbox', {
        name: 'Идентификационный код (графа 6)',
      }) as HTMLInputElement
    ).value,
  ).toBe('Свой компонент');
});

it('reopens the individual selection editor with entered values after a page remount', async () => {
  const app = renderApp();
  await navigate('Направление на индивидуальный подбор', 'summary-request');
  openDirection();
  const input = screen.getByRole('textbox', { name: 'Наименование компонента донорской крови' });
  fireEvent.change(input, { target: { value: 'Свой компонент' } });
  await waitFor(() => expect(readDraft(directionKey).requiredComponent).toBe('Свой компонент'));
  app.unmount();
  renderApp();
  const restored = await screen.findByRole('dialog', { name: 'Выбор компонента и показания' });
  expect(
    (
      within(restored).getByRole('textbox', {
        name: 'Наименование компонента донорской крови',
      }) as HTMLInputElement
    ).value,
  ).toBe('Свой компонент');
});
