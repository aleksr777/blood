import type { PropsWithChildren } from 'react';
import { AnimatedReveal } from '../animated-reveal/animated-reveal';
import styles from './radio-linked-details.module.css';

export const RadioLinkedDetails = ({
  open,
  section = false,
  children,
}: PropsWithChildren<{ open: boolean; section?: boolean }>) => (
  <AnimatedReveal open={open}>
    <div className={section ? styles.section : styles.field}>{children}</div>
  </AnimatedReveal>
);
