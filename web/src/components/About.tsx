'use client';

import WordsPullUpMultiStyle from './WordsPullUpMultiStyle';
import ScrollRevealText from './ScrollRevealText';

export default function About() {
  return (
    <section id="how" className="bg-black px-4 py-24 md:py-32">
      <div className="mx-auto flex max-w-6xl flex-col items-center rounded-[1.5rem] bg-[#101010] px-6 py-16 text-center md:px-12 md:py-24">
        <span className="mb-6 text-[10px] uppercase tracking-[0.2em] text-primary sm:text-xs">
          How it works
        </span>

        <WordsPullUpMultiStyle
          className="max-w-3xl text-3xl leading-[0.95] sm:text-4xl sm:leading-[0.9] md:text-5xl lg:text-6xl xl:text-7xl"
          segments={[
            { text: 'Prisma does not judge your email.', className: 'font-normal' },
            {
              text: 'It decides the best reply,',
              className: 'italic font-serif',
            },
            {
              text: 'following your rules — classified, prioritized, and drafted.',
              className: 'font-normal',
            },
          ]}
        />

        <div className="mt-10 max-w-2xl">
          <ScrollRevealText
            className="text-xs leading-relaxed sm:text-sm md:text-base"
            text="You write plain-English business rules once. When an email arrives, a GenLayer leader classifies it, sets a priority, and drafts an on-brand reply. Independent validators re-run the same decision and must agree on the routing before it is recorded on-chain — so the answer is reproducible and tamper-resistant, never one model's private guess."
          />
        </div>
      </div>
    </section>
  );
}
