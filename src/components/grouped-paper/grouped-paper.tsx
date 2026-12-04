import { useLayoutEffect, useRef, useState, type PropsWithChildren, type RefObject } from 'react';
import './grouped-paper.css';

type Props = PropsWithChildren<{
  className: string;
  readOnly: boolean;
  paperRef?: RefObject<HTMLDivElement>;
}>;

export const GroupedPaper = ({ children, className, readOnly, paperRef }: Props) => {
  const localRef = useRef<HTMLDivElement>(null);
  const ref = paperRef ?? localRef;
  const [group, setGroup] = useState<string | null>(null);

  const highlight = (target: EventTarget | null) => {
    const paper = ref.current;
    let node = target instanceof Element ? target : null;
    if (!readOnly && paper && paper.contains(node)) {
      while (node && node !== paper) {
        const name = node.getAttribute('data-cell-group');
        if (name) {
          setGroup(name);
          return;
        }
        node = node.parentElement;
      }
    }
    setGroup(null);
  };

  useLayoutEffect(() => {
    const cells = ref.current?.querySelectorAll('[data-cell-group]');
    if (!cells) return;
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      if (!readOnly && group && cell.getAttribute('data-cell-group') === group)
        cell.setAttribute('data-group-highlight', '');
      else cell.removeAttribute('data-group-highlight');
    }
    if (readOnly) setGroup(null);
  }, [children, group, readOnly, ref]);

  return (
    <div
      ref={ref}
      className={className}
      data-document-paper
      onMouseOver={(event) => highlight(event.target)}
      onMouseMove={(event) => highlight(event.target)}
      onMouseLeave={() => setGroup(null)}
      onFocus={(event) => highlight(event.target)}
      onBlur={(event) => highlight(event.relatedTarget)}
    >
      {children}
    </div>
  );
};
