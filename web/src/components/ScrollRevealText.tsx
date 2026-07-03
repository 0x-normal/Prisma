'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';

function AnimatedLetter({
  char,
  index,
  total,
  progress,
}: {
  char: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const charProgress = index / total;
  const opacity = useTransform(
    progress,
    [charProgress - 0.1, charProgress + 0.05],
    [0.2, 1]
  );
  return (
    <motion.span style={{ opacity }} className="inline">
      {char === ' ' ? '\u00A0' : char}
    </motion.span>
  );
}

/**
 * Progressive text reveal: each character's opacity fades from 0.2 -> 1 based on
 * scroll position across the element (offset ['start 0.8', 'end 0.2']).
 */
export default function ScrollRevealText({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.8', 'end 0.2'],
  });

  const chars = text.split('');
  return (
    <p ref={ref} className={className}>
      {chars.map((c, i) => (
        <AnimatedLetter
          key={i}
          char={c}
          index={i}
          total={chars.length}
          progress={scrollYProgress}
        />
      ))}
    </p>
  );
}
