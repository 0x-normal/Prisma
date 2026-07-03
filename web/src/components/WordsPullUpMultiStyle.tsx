'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

export type Segment = { text: string; className?: string };

type Props = {
  segments: Segment[];
  className?: string;
};

/**
 * Takes styled segments, splits each into words (preserving per-word className),
 * and pulls every word up (y:20 -> 0) with a shared staggered delay.
 */
export default function WordsPullUpMultiStyle({ segments, className = '' }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });

  const words: Segment[] = segments.flatMap((seg) =>
    seg.text.split(' ').map((w) => ({ text: w, className: seg.className }))
  );

  return (
    <div ref={ref} className={`inline-flex flex-wrap justify-center ${className}`}>
      {words.map((word, i) => (
        <span key={i} className="relative inline-block overflow-hidden">
          <motion.span
            className={`inline-block ${word.className ?? ''}`}
            initial={{ y: 20, opacity: 0 }}
            animate={inView ? { y: 0, opacity: 1 } : { y: 20, opacity: 0 }}
            transition={{ duration: 0.7, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            {word.text}
            {i < words.length - 1 && '\u00A0'}
          </motion.span>
        </span>
      ))}
    </div>
  );
}
