// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { useRequestWindowState } from '../blood-requests/use-request-window-state';
import { useRegistrationWindowState } from '../transfusion-registration/use-registration-window-state';
import { useDocumentState } from '../saved-document/use-document-state';

beforeEach(() => window.sessionStorage.clear());
afterEach(cleanup);

it('restores request and registration editors and the registry after remounting', () => {
  const request = renderHook(() => useRequestWindowState('component-request', ['component']));
  act(() => request.result.current.setEditor('component'));
  request.unmount();
  const restored = renderHook(() => useRequestWindowState('component-request', ['component']));
  expect(restored.result.current.editor).toBe('component');
  act(() => restored.result.current.setEditor(null));
  act(() => restored.result.current.setRegistryOpen(true));
  restored.unmount();
  expect(
    renderHook(() => useRequestWindowState('component-request', ['component'])).result.current
      .registryOpen,
  ).toBe(true);

  const registration = renderHook(() => useRegistrationWindowState(null));
  act(() => registration.result.current.setTableEditorOpen(true));
  registration.unmount();
  expect(renderHook(() => useRegistrationWindowState(null)).result.current.tableEditorOpen).toBe(
    true,
  );
});

it('restores unsaved edits of an opened saved document and clears them on close', () => {
  const key = 'blood:ui:test:saved';
  const useSaved = () => useDocumentState(() => ({ diagnosis: '' }), undefined, key);
  const first = renderHook(useSaved);
  act(() =>
    first.result.current.open({ id: 8, recipientId: 2 }, { diagnosis: 'Исходный' }, 'edit'),
  );
  act(() => first.result.current.setValues({ diagnosis: 'Несохранённая правка' }));
  first.unmount();
  const restored = renderHook(useSaved);
  expect(restored.result.current.values.diagnosis).toBe('Несохранённая правка');
  expect(restored.result.current.hasChanges).toBe(true);
  act(() => restored.result.current.close());
  expect(window.sessionStorage.getItem(key)).toBeNull();
});
