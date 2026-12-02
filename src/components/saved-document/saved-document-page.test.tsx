// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { SavedDocumentPage } from './saved-document-page';

afterEach(cleanup);

const printFinished = () => window.dispatchEvent(new Event('afterprint'));

it('saves a filled draft after printing without opening a confirmation dialog', async () => {
  const onSave = vi.fn(async () => true);
  render(
    <SavedDocumentPage document={{ mode: 'draft', hasChanges: false }} hasContent onSave={onSave}>
      <p>Заполненный бланк</p>
    </SavedDocumentPage>,
  );

  expect(onSave).not.toHaveBeenCalled();
  act(printFinished);
  await waitFor(() => expect(onSave).toHaveBeenCalledOnce());
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getByText('Заполненный бланк')).toBeTruthy();
});

it.each([
  [{ mode: 'draft', hasChanges: false }, false],
  [{ mode: 'view', hasChanges: false }, true],
  [{ mode: 'edit', hasChanges: false }, true],
] as const)(
  'does not save a blank or unchanged document after printing',
  (document, hasContent) => {
    const onSave = vi.fn(async () => true);
    render(<SavedDocumentPage document={document} hasContent={hasContent} onSave={onSave} />);
    act(printFinished);
    expect(onSave).not.toHaveBeenCalled();
  },
);

it('saves unsaved edits and uses the latest document state on later prints', async () => {
  const onSave = vi.fn(async () => true);
  const { rerender, unmount } = render(
    <SavedDocumentPage document={{ mode: 'edit', hasChanges: true }} hasContent onSave={onSave} />,
  );
  act(printFinished);
  await waitFor(() => expect(onSave).toHaveBeenCalledOnce());

  rerender(
    <SavedDocumentPage document={{ mode: 'edit', hasChanges: false }} hasContent onSave={onSave} />,
  );
  act(printFinished);
  expect(onSave).toHaveBeenCalledOnce();
  unmount();
  act(printFinished);
  expect(onSave).toHaveBeenCalledOnce();
});

it('does not launch a second save while the first print is being saved', async () => {
  let resolveSave!: (saved: boolean) => void;
  const onSave = vi.fn(() => new Promise<boolean>((resolve) => (resolveSave = resolve)));
  render(
    <SavedDocumentPage
      document={{ mode: 'draft', hasChanges: false }}
      hasContent
      onSave={onSave}
    />,
  );
  act(() => {
    printFinished();
    printFinished();
  });
  await waitFor(() => expect(onSave).toHaveBeenCalledOnce());
  await act(async () => resolveSave(true));
});
