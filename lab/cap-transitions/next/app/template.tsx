'use client';
// A template remounts on every navigation (a layout does not): that is
// the hook for the enter animation. Exit lives in TransitionLink.
import { motion } from 'motion/react';
import { useEffect } from 'react';
import { reveal } from '../lib/curtain';

export default function Template({ children }: { children: React.ReactNode }) {
  useEffect(() => { void reveal(); }, []);
  const reduce = typeof matchMedia !== 'undefined'
    && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.2, 0.7, 0.1, 1] }}
      style={{ display: 'grid', gap: 24 }}
    >
      {children}
    </motion.div>
  );
}
