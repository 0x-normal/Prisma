'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import WordsPullUpMultiStyle from './WordsPullUpMultiStyle';

const ease = [0.22, 1, 0.36, 1] as const;

type RuleCard = {
  number: string;
  title: string;
  icon: string;
  items: string[];
};

const CARDS: RuleCard[] = [
  {
    number: '01',
    title: 'Rule Engine.',
    icon: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260405_171918_4a5edc79-d78f-4637-ac8b-53c43c220606.png&w=1280&q=85',
    items: [
      'Plain-English rules, no code',
      'Refund, sales & support policies',
      'On-brand tone and voice',
      'Update rules any time (owner only)',
    ],
  },
  {
    number: '02',
    title: 'Smart Routing.',
    icon: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260405_171741_ed9845ab-f5b2-4018-8ce7-07cc01823522.png&w=1280&q=85',
    items: [
      'Auto-classified into 7 categories',
      'Priority from low to urgent',
      'Best reply drafted, not judged',
    ],
  },
  {
    number: '03',
    title: 'Consensus Seal.',
    icon: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260405_171809_f56666dc-c099-4778-ad82-9ad4f209567b.png&w=1280&q=85',
    items: [
      'Validators re-run every decision',
      'Must agree on category & priority',
      'Recorded on-chain, tamper-resistant',
    ],
  },
];

function CardShell({
  index,
  children,
  className = '',
}: {
  index: number;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });
  return (
    <motion.div
      ref={ref}
      initial={{ scale: 0.95, opacity: 0 }}
      animate={inView ? { scale: 1, opacity: 1 } : { scale: 0.95, opacity: 0 }}
      transition={{ duration: 0.7, delay: index * 0.15, ease }}
      className={`overflow-hidden rounded-2xl ${className}`}
    >
      {children}
    </motion.div>
  );
}

export default function Features() {
  return (
    <section id="features" className="relative min-h-screen bg-black px-4 py-24 md:py-32">
      <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.15]" />

      <div className="relative mx-auto max-w-7xl">
        <div className="mb-14 flex flex-col items-center text-center">
          <WordsPullUpMultiStyle
            className="text-xl font-normal sm:text-2xl md:text-3xl lg:text-4xl"
            segments={[
              {
                text: 'Studio-grade replies for every inbox.',
                className: 'text-primary',
              },
            ]}
          />
          <WordsPullUpMultiStyle
            className="mt-1 text-xl font-normal sm:text-2xl md:text-3xl lg:text-4xl"
            segments={[
              { text: 'Built on rules. Sealed by consensus.', className: 'text-gray-500' },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:gap-2 md:grid-cols-2 md:gap-1 lg:h-[480px] lg:grid-cols-4">
          {/* Card 1 — video */}
          <CardShell index={0} className="relative min-h-[320px] lg:min-h-0">
            <video
              className="absolute inset-0 h-full w-full object-cover"
              autoPlay
              loop
              muted
              playsInline
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260406_133058_0504132a-0cf3-4450-a370-8ea3b05c95d4.mp4"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <div className="absolute bottom-0 left-0 p-6">
              <p className="text-lg font-medium" style={{ color: '#E1E0CC' }}>
                Your inbox, answered.
              </p>
            </div>
          </CardShell>

          {/* Cards 2-4 — rule cards */}
          {CARDS.map((card, i) => (
            <CardShell
              key={card.number}
              index={i + 1}
              className="flex min-h-[320px] flex-col bg-[#212121] p-6 lg:min-h-0"
            >
              <Image
                src={card.icon}
                alt=""
                width={48}
                height={48}
                unoptimized
                className="h-10 w-10 rounded-lg object-cover sm:h-12 sm:w-12"
              />
              <h3 className="mt-4 text-base font-medium text-primary sm:text-lg">
                <span className="mr-2 text-gray-500">{card.number}</span>
                {card.title}
              </h3>

              <ul className="mt-4 flex flex-1 flex-col gap-2.5">
                {card.items.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="text-xs text-gray-400 sm:text-sm">{item}</span>
                  </li>
                ))}
              </ul>

              <a
                href="#try"
                className="group mt-5 flex items-center gap-1.5 text-xs text-primary sm:text-sm"
              >
                Learn more
                <ArrowRight className="h-3.5 w-3.5 -rotate-45 transition-transform group-hover:translate-x-0.5" />
              </a>
            </CardShell>
          ))}
        </div>
      </div>
    </section>
  );
}
