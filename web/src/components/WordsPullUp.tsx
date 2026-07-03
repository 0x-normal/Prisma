'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

type Props = {
  text: string;
  className?: string;
  showAsterisk?: boolean;
};

/**
 * Splits text by spaces; each word slides up from y:20 with a staggered delay.
 * Triggered once when scrolled into view. Optionally appends a superscript
 * asterisk after the final "a" of the last word (matches the "Prism a*" logo).
 */
export default function WordsPullUp({ text, className = '', showAsterisk = false }: Props) {
  const words = text.split(' ');
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });

  return (
    <div ref={ref} className={`inline-flex flex-wrap ${className}`}>
      {words.map((word, i) => {
        const isLast = i === words.length - 1;
        return (
          <span key={i} className="relative inline-block overflow-hidden">
            <motion.span
              className="inline-block"
              initial={{ y: 20, opacity: 0 }}
              animate={inView ? { y: 0, opacity: 1 } : { y: 20, opacity: 0 }}
              transition={{
                duration: 0.7,
                delay: i * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {word}
              {isLast && showAsterisk && (
                <span className="absolute top-[0.65em] -right-[0.3em] text-[0.31em]">*</span>
              )}
              {i < words.length - 1 && '\u00A0'}
            </motion.span>
          </span>
        );
      })}
    </div>
  );
}
