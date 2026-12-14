'use client';
// A template remounts on every navigation (a layout does not): that is
// the hook for the enter. The words rise in from shared/motion.js; the
// container only fades so nothing flashes between the two.
import { motion } from 'motion/react';
import { useEffect } from 'react';
import { enter } from '../../shared/motion.js';

export default function Template({ children }: { children: React.ReactNode }) {
  useEffect(() => { void enter(document); }, []);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      style={{ display: 'contents' }}
    >
      {children}
    </motion.div>
  );
}
