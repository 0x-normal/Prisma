'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import WordsPullUp from './WordsPullUp';
import WalletPill from './WalletPill';

const NAV = ['How it works', 'Rules', 'Consensus', 'Features', 'Try it'];
const ANCHORS = ['#how', '#how', '#consensus', '#features', '#try'];

const ease = [0.16, 1, 0.3, 1] as const;

export default function Hero() {
  return (
    <section className="h-screen w-full p-4 md:p-6">
      <div className="relative h-full w-full overflow-hidden rounded-2xl md:rounded-[2rem]">
        {/* background video */}
        <video
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          loop
          muted
          playsInline
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_170732_8a9ccda6-5cff-4628-b164-059c500a2b41.mp4"
        />
        {/* noise + gradient overlays */}
        <div className="noise-overlay pointer-events-none absolute inset-0 opacity-[0.7] mix-blend-overlay" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/60" />

        {/* navbar pill hanging from top center */}
        <nav className="absolute left-1/2 top-0 z-20 -translate-x-1/2">
          <div className="flex items-center gap-3 rounded-b-2xl bg-black px-4 py-2 sm:gap-6 md:gap-12 md:rounded-b-3xl md:px-8 lg:gap-14">
            {NAV.map((item, i) => (
              <a
                key={item}
                href={ANCHORS[i]}
                className="whitespace-nowrap text-[10px] transition-colors sm:text-xs md:text-sm"
                style={{ color: 'rgba(225, 224, 204, 0.8)' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#E1E0CC')}
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = 'rgba(225, 224, 204, 0.8)')
                }
              >
                {item}
              </a>
            ))}
          </div>
        </nav>

        {/* wallet pill top-right */}
        <div className="absolute right-4 top-4 z-20 md:right-6 md:top-6">
          <WalletPill />
        </div>

        {/* hero content bottom-aligned */}
        <div className="absolute bottom-0 left-0 right-0 z-10 grid grid-cols-1 items-end gap-6 p-5 sm:p-8 md:grid-cols-12 md:p-10 lg:p-12">
          <div className="md:col-span-8">
            <WordsPullUp
              text="Prisma"
              showAsterisk
              className="text-[26vw] font-medium leading-[0.85] tracking-[-0.07em] sm:text-[24vw] md:text-[22vw] lg:text-[20vw] xl:text-[19vw] 2xl:text-[20vw]"
            />
          </div>

          <div className="flex flex-col gap-5 md:col-span-4 md:pb-6">
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5, ease }}
              className="text-xs leading-[1.2] text-primary/70 sm:text-sm md:text-base"
            >
              Prisma reads every incoming email — sales, support, refunds, partnerships,
              applications — and drafts the single best reply according to your business
              rules. The decision is settled by GenLayer consensus, not one black box.
            </motion.p>

            <motion.a
              href="#try"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.7, ease }}
              className="group flex w-fit items-center gap-2 rounded-full bg-primary py-1.5 pl-5 pr-1.5 font-medium text-black transition-all hover:gap-3"
            >
              <span className="text-sm sm:text-base">Draft a reply</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black transition-transform group-hover:scale-110 sm:h-10 sm:w-10">
                <ArrowRight className="h-4 w-4 text-primary" />
              </span>
            </motion.a>
          </div>
        </div>
      </div>
    </section>
  );
}
