// Split-line reveal with Motion. Lines are declared (not measured), so
// the reveal is identical in English and Arabic and never breaks on a
// font swap. Each line rises out of its own mask. Reduced motion: lines
// are simply visible.
import { motion } from 'motion/react';
import { useRef } from 'react';
import { useReducedMotion } from '../motion/reduced';
import { useFitWidth } from './useFitWidth';

const EASE = [0.16, 1, 0.3, 1] as const;

export function SplitLines({ lines, show, fit = -1, id }: {
  lines: string[];
  show: boolean;
  fit?: number;
  id: string;
}) {
  const reduced = useReducedMotion();
  return (
    <h2 className="headline" id={id}>
      {lines.map((text, i) => (
        <span className="line-mask" key={text}>
          <FitLine fit={i === fit}>
            <motion.span className="line-inner" initial={false}
              animate={{ y: show || reduced ? '0%' : '115%' }}
              transition={{ duration: reduced ? 0 : 1.05, ease: EASE,
                delay: show ? i * 0.09 : 0 }}>
              {text}
            </motion.span>
          </FitLine>
        </span>
      ))}
    </h2>
  );
}

function FitLine({ fit, children }: { fit: boolean;
  children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useFitWidth(ref, fit);
  return <span ref={ref} className={fit ? 'fit' : undefined}>{children}</span>;
}
